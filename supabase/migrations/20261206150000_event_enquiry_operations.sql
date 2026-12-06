BEGIN;

CREATE TABLE public.event_enquiries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  reference text GENERATED ALWAYS AS ('ZAP-' || upper(substr(replace(id::text, '-', ''), 1, 12))) STORED UNIQUE,
  name text NOT NULL CHECK (char_length(btrim(name)) BETWEEN 2 AND 120),
  phone text NOT NULL CHECK (phone ~ '^\+?[0-9 ()-]+$' AND char_length(regexp_replace(phone,'[^0-9]','','g')) BETWEEN 10 AND 15),
  phone_digits text GENERATED ALWAYS AS (regexp_replace(phone,'[^0-9]','','g')) STORED,
  email text CHECK (email IS NULL OR (char_length(email)<=254 AND email ~* '^[^\s@]+@[^\s@]+\.[^\s@]+$')),
  service_id text NOT NULL CHECK (char_length(service_id) BETWEEN 1 AND 100),
  service_name text NOT NULL CHECK (char_length(service_name) BETWEEN 1 AND 160),
  option_name text NOT NULL DEFAULT '' CHECK (char_length(option_name)<=200),
  area_name text NOT NULL DEFAULT '' CHECK (char_length(area_name)<=120),
  event_date date,
  budget text NOT NULL DEFAULT '' CHECK (char_length(budget)<=80),
  subject text NOT NULL CHECK (char_length(subject) BETWEEN 1 AND 200),
  message text NOT NULL DEFAULT '' CHECK (char_length(message)<=5000),
  source_path text NOT NULL DEFAULT '/contact' CHECK (source_path ~ '^/[^/]' AND char_length(source_path)<=600 OR source_path='/'),
  flagged boolean NOT NULL DEFAULT false,
  status text NOT NULL DEFAULT 'new' CHECK (status IN ('new','contacted','quoted','confirmed','completed','cancelled')),
  internal_notes text NOT NULL DEFAULT '' CHECK (char_length(internal_notes)<=5000),
  follow_up_at timestamptz,
  quoted_amount numeric(12,2) CHECK (quoted_amount IS NULL OR quoted_amount>=0),
  archived_at timestamptz,
  version integer NOT NULL DEFAULT 1,
  request_hash text NOT NULL CHECK (char_length(request_hash)=64),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_enquiries_recent ON public.event_enquiries(created_at DESC);
CREATE INDEX event_enquiries_active_status ON public.event_enquiries(status, created_at DESC) WHERE archived_at IS NULL;
CREATE INDEX event_enquiries_event_date ON public.event_enquiries(event_date) WHERE archived_at IS NULL;
CREATE INDEX event_enquiries_follow_up ON public.event_enquiries(follow_up_at) WHERE archived_at IS NULL;
CREATE INDEX event_enquiries_service ON public.event_enquiries(service_id);
CREATE INDEX event_enquiries_phone ON public.event_enquiries(regexp_replace(phone,'[^0-9]','','g'));

ALTER TABLE public.event_enquiries ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.event_enquiries FROM PUBLIC, anon, authenticated;
GRANT SELECT, UPDATE ON public.event_enquiries TO authenticated;
CREATE POLICY "Event administrators read enquiries" ON public.event_enquiries FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));
CREATE POLICY "Event administrators update enquiries" ON public.event_enquiries FOR UPDATE TO authenticated USING (public.has_role(auth.uid(),'admin')) WITH CHECK (public.has_role(auth.uid(),'admin'));

CREATE TABLE public.event_enquiry_activity (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  enquiry_id uuid NOT NULL REFERENCES public.event_enquiries(id) ON DELETE CASCADE,
  actor_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  action text NOT NULL CHECK (action IN ('received','updated','archived','restored')),
  from_status text,
  to_status text,
  changed_fields text[] NOT NULL DEFAULT '{}',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX event_enquiry_activity_by_enquiry ON public.event_enquiry_activity(enquiry_id,created_at DESC);
ALTER TABLE public.event_enquiry_activity ENABLE ROW LEVEL SECURITY;
REVOKE ALL ON public.event_enquiry_activity FROM PUBLIC, anon, authenticated;
GRANT SELECT ON public.event_enquiry_activity TO authenticated;
CREATE POLICY "Event administrators read activity" ON public.event_enquiry_activity FOR SELECT TO authenticated USING (public.has_role(auth.uid(),'admin'));

CREATE FUNCTION public.event_enquiry_touch() RETURNS trigger LANGUAGE plpgsql SET search_path=public,pg_temp AS $$
BEGIN
  NEW.updated_at := clock_timestamp();
  NEW.version := OLD.version+1;
  -- The original submission and receipt remain stable during operational edits.
  NEW.id := OLD.id; NEW.created_at := OLD.created_at; NEW.request_hash := OLD.request_hash;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_enquiry_touch() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_enquiry_touch BEFORE UPDATE ON public.event_enquiries FOR EACH ROW EXECUTE FUNCTION public.event_enquiry_touch();

CREATE FUNCTION public.event_enquiry_audit() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE changed text[]; event_action text;
BEGIN
  IF TG_OP='INSERT' THEN
    INSERT INTO public.event_enquiry_activity(enquiry_id,actor_id,action,to_status) VALUES(NEW.id,auth.uid(),'received',NEW.status);
  ELSE
    SELECT coalesce(array_agg(key),'{}'::text[]) INTO changed FROM jsonb_each(to_jsonb(NEW)) WHERE key NOT IN ('updated_at','version','request_hash') AND value IS DISTINCT FROM to_jsonb(OLD)->key;
    IF cardinality(changed)=0 THEN RETURN NEW; END IF;
    event_action := CASE WHEN OLD.archived_at IS NULL AND NEW.archived_at IS NOT NULL THEN 'archived' WHEN OLD.archived_at IS NOT NULL AND NEW.archived_at IS NULL THEN 'restored' ELSE 'updated' END;
    INSERT INTO public.event_enquiry_activity(enquiry_id,actor_id,action,from_status,to_status,changed_fields) VALUES(NEW.id,auth.uid(),event_action,OLD.status,NEW.status,changed);
  END IF;
  RETURN NEW;
END;
$$;
REVOKE ALL ON FUNCTION public.event_enquiry_audit() FROM PUBLIC,anon,authenticated;
CREATE TRIGGER event_enquiry_audit AFTER INSERT OR UPDATE ON public.event_enquiries FOR EACH ROW EXECUTE FUNCTION public.event_enquiry_audit();

-- A narrow public submission function returns only a receipt. Public clients
-- cannot select, modify or insert operational fields in the underlying table.
CREATE FUNCTION public.submit_event_enquiry(p_id uuid,p_payload jsonb) RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path=public,pg_temp AS $$
DECLARE fingerprint text; saved public.event_enquiries; existing public.event_enquiries;
BEGIN
  IF p_id IS NULL OR jsonb_typeof(p_payload) IS DISTINCT FROM 'object' THEN RAISE EXCEPTION 'Invalid enquiry' USING ERRCODE='22023'; END IF;
  fingerprint := encode(sha256(convert_to(p_payload::text,'UTF8')),'hex');
  INSERT INTO public.event_enquiries(id,request_hash,name,phone,email,service_id,service_name,option_name,area_name,event_date,budget,subject,message,source_path,flagged)
  VALUES(p_id,fingerprint,btrim(p_payload->>'name'),btrim(p_payload->>'phone'),nullif(btrim(p_payload->>'email'),''),p_payload->>'service_id',p_payload->>'service_name',coalesce(p_payload->>'option_name',''),coalesce(p_payload->>'area_name',''),nullif(p_payload->>'event_date','')::date,coalesce(p_payload->>'budget',''),p_payload->>'subject',coalesce(p_payload->>'message',''),coalesce(p_payload->>'source_path','/contact'),coalesce((p_payload->>'flagged')::boolean,false))
  ON CONFLICT(id) DO NOTHING RETURNING * INTO saved;
  IF saved.id IS NULL THEN
    SELECT * INTO existing FROM public.event_enquiries WHERE id=p_id;
    IF existing.request_hash IS DISTINCT FROM fingerprint THEN RAISE EXCEPTION 'Enquiry identifier already used' USING ERRCODE='23505'; END IF;
    RETURN jsonb_build_object('id',existing.id,'reference',existing.reference);
  END IF;
  RETURN jsonb_build_object('id',saved.id,'reference',saved.reference);
END;
$$;
REVOKE ALL ON FUNCTION public.submit_event_enquiry(uuid,jsonb) FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.submit_event_enquiry(uuid,jsonb) TO anon,authenticated;

-- Bring forward celebration submissions, without importing vehicle enquiries.
INSERT INTO public.event_enquiries(id,request_hash,name,phone,email,service_id,service_name,subject,message,source_path,status,created_at,updated_at)
SELECT id,encode(sha256(convert_to(id::text,'UTF8')),'hex'),name,phone,nullif(email,''),'event-decoration',coalesce(items[1],'Event Decoration'),coalesce(nullif(subject,''),'Celebration enquiry'),coalesce(notes,''),'/contact',CASE status WHEN 'done' THEN 'completed' WHEN 'scheduled' THEN 'confirmed' WHEN 'contacted' THEN 'contacted' WHEN 'cancelled' THEN 'cancelled' ELSE 'new' END,created_at,coalesce(updated_at,created_at)
FROM public.leads WHERE vehicle_type='celebration' AND char_length(btrim(name))>=2 AND char_length(regexp_replace(phone,'[^0-9]','','g')) BETWEEN 10 AND 15
ON CONFLICT(id) DO NOTHING;

-- Legacy tables and grants are deliberately unchanged. The application no
-- longer consumes them; the event workspace has its own isolated policies.

CREATE FUNCTION public.event_admin_overview() RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
  SELECT jsonb_build_object('total',count(*),'new',count(*) FILTER(WHERE status='new'),'active',count(*) FILTER(WHERE status IN ('new','contacted','quoted')),'confirmed',count(*) FILTER(WHERE status='confirmed'),'completed',count(*) FILTER(WHERE status='completed'),'followUpsDue',count(*) FILTER(WHERE follow_up_at<=now() AND status NOT IN ('completed','cancelled')),'upcoming',count(*) FILTER(WHERE event_date>=(now() AT TIME ZONE 'Asia/Kolkata')::date AND status='confirmed'),'confirmedQuoteValue',coalesce(sum(quoted_amount) FILTER(WHERE status='confirmed'),0)) INTO result FROM public.event_enquiries WHERE archived_at IS NULL;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.event_admin_overview() FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.event_admin_overview() TO authenticated;

CREATE FUNCTION public.event_admin_customers(p_search text DEFAULT '',p_limit integer DEFAULT 25,p_offset integer DEFAULT 0) RETURNS jsonb LANGUAGE plpgsql SECURITY INVOKER SET search_path=public,pg_temp AS $$
DECLARE result jsonb;
BEGIN
  IF NOT public.has_role(auth.uid(),'admin') THEN RAISE EXCEPTION 'Administrator access required' USING ERRCODE='42501'; END IF;
  IF p_limit NOT BETWEEN 1 AND 100 OR p_offset<0 OR char_length(p_search)>100 THEN RAISE EXCEPTION 'Invalid customer search' USING ERRCODE='22023'; END IF;
  WITH normalized AS (
    SELECT *,CASE WHEN char_length(regexp_replace(phone,'[^0-9]','','g'))=12 AND left(regexp_replace(phone,'[^0-9]','','g'),2)='91' THEN right(regexp_replace(phone,'[^0-9]','','g'),10) ELSE regexp_replace(phone,'[^0-9]','','g') END AS phone_key FROM public.event_enquiries WHERE archived_at IS NULL
  ), contacts AS (
    SELECT phone_key AS key,(array_agg(name ORDER BY created_at DESC))[1] AS name,(array_agg(phone ORDER BY created_at DESC))[1] AS phone,(array_agg(email ORDER BY (email IS NOT NULL) DESC,created_at DESC))[1] AS email,(array_agg(area_name ORDER BY (area_name<>'') DESC,created_at DESC))[1] AS area_name,count(*) AS enquiries,count(*) FILTER(WHERE status IN ('confirmed','completed')) AS bookings,max(created_at) AS last_activity,array_agg(DISTINCT service_name) AS services FROM normalized GROUP BY phone_key
  ), filtered AS (
    SELECT * FROM contacts WHERE p_search='' OR position(lower(p_search) IN lower(concat_ws(' ',name,phone,email,area_name,array_to_string(services,' '))))>0
  ), page AS (SELECT * FROM filtered ORDER BY last_activity DESC,key LIMIT p_limit OFFSET p_offset)
  SELECT jsonb_build_object('total',(SELECT count(*) FROM filtered),'rows',coalesce((SELECT jsonb_agg(to_jsonb(page)) FROM page),'[]'::jsonb)) INTO result;
  RETURN result;
END;
$$;
REVOKE ALL ON FUNCTION public.event_admin_customers(text,integer,integer) FROM PUBLIC,anon;
GRANT EXECUTE ON FUNCTION public.event_admin_customers(text,integer,integer) TO authenticated;
CREATE FUNCTION public.event_enquiry_health() RETURNS boolean LANGUAGE sql STABLE SET search_path=public,pg_temp AS $$ SELECT true $$;
REVOKE ALL ON FUNCTION public.event_enquiry_health() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.event_enquiry_health() TO anon,authenticated;
NOTIFY pgrst,'reload schema';
COMMIT;
