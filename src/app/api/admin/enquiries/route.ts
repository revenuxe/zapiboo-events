import { adminApiSession } from "@/lib/admin-api";
import { eventStatuses, eventToday, isEventDate } from "@/lib/event-enquiries";

export async function GET(request: Request) {
  const session = await adminApiSession();
  if (session.response) return session.response;
  const { supabase } = session;
  const params = new URL(request.url).searchParams;
  const page = Math.max(1, Math.min(10000, Math.floor(Number(params.get("page")) || 1)));
  const pageSize = 25;
  const search = (params.get("q") || "").trim().slice(0, 100);
  const mode = params.get("mode");
  try {
    if (mode === "overview") {
      const { data, error } = await supabase.rpc("event_admin_overview");
      if (error) throw error;
      return Response.json(data, { headers: { "Cache-Control": "no-store" } });
    }
    if (mode === "customers") {
      const { data, error } = await supabase.rpc("event_admin_customers", {
        p_search: search,
        p_limit: pageSize,
        p_offset: (page - 1) * pageSize,
      });
      if (error) throw error;
      return Response.json(
        { ...(data as object), page, pageSize },
        { headers: { "Cache-Control": "no-store" } },
      );
    }
    let query = supabase.from("event_enquiries").select("*", { count: "exact" });
    if (params.get("archived") === "true") query = query.not("archived_at", "is", null);
    else query = query.is("archived_at", null);
    const status = params.get("status");
    if (status && status !== "all") {
      if (!eventStatuses.includes(status as (typeof eventStatuses)[number]))
        return Response.json({ error: "Invalid status filter." }, { status: 400 });
      query = query.eq("status", status as (typeof eventStatuses)[number]);
    }
    const service = params.get("service");
    if (service && service !== "all") query = query.eq("service_id", service.slice(0, 100));
    if (search) {
      const term = search.replace(/[^\p{L}\p{N}\s@.+-]/gu, " ").trim();
      if (term) {
        const conditions = [
          "name",
          "phone",
          "email",
          "service_name",
          "option_name",
          "area_name",
          "reference",
          "subject",
        ].map((field) => `${field}.ilike.%${term}%`);
        const digits = term.replace(/\D/g, "");
        if (digits.length >= 3) conditions.push(`phone_digits.ilike.%${digits}%`);
        query = query.or(conditions.join(","));
      }
    }
    if (params.get("due") === "true")
      query = query
        .lte("follow_up_at", new Date().toISOString())
        .not("status", "in", "(completed,cancelled)");
    if (mode === "calendar")
      query = query
        .not("event_date", "is", null)
        .gte("event_date", params.get("from") || eventToday())
        .not("status", "in", "(cancelled,completed)");
    const from = params.get("from"),
      to = params.get("to");
    if (from) {
      if (!isEventDate(from))
        return Response.json({ error: "Invalid start date." }, { status: 400 });
      query = query.gte("event_date", from);
    }
    if (to) {
      if (!isEventDate(to)) return Response.json({ error: "Invalid end date." }, { status: 400 });
      query = query.lte("event_date", to);
    }
    if (from && to && from > to)
      return Response.json(
        { error: "The start date must be before the end date." },
        { status: 400 },
      );
    query =
      mode === "calendar"
        ? query.order("event_date", { ascending: true }).order("created_at", { ascending: false })
        : query.order("created_at", { ascending: false });
    const { data, error, count } = await query.range((page - 1) * pageSize, page * pageSize - 1);
    if (error) throw error;
    return Response.json(
      { rows: data, total: count ?? 0, page, pageSize },
      { headers: { "Cache-Control": "no-store" } },
    );
  } catch {
    return Response.json(
      { error: "Could not load event enquiries. Please retry." },
      { status: 503 },
    );
  }
}
