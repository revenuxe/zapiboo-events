BEGIN;

-- Enquiry activity is removed by the existing ON DELETE CASCADE foreign key.
-- Customers and anonymous visitors receive no deletion access.
GRANT DELETE ON public.event_enquiries TO authenticated;
CREATE POLICY "Event administrators delete enquiries"
  ON public.event_enquiries
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'));

NOTIFY pgrst, 'reload schema';
COMMIT;
