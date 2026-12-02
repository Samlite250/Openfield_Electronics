DROP POLICY IF EXISTS "Orders: admin all" ON public.orders;
DROP POLICY IF EXISTS "Orders: all access" ON public.orders;
DROP POLICY IF EXISTS "orders_all_access" ON public.orders;

CREATE POLICY "Orders: admin all"
  ON public.orders
  FOR ALL
  TO authenticated
  USING (public.is_admin())
  WITH CHECK (public.is_admin());
