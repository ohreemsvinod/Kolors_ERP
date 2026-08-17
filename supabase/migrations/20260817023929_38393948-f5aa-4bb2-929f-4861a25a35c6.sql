create or replace function public.is_staff(_user_id uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from public.user_roles
    where user_id = _user_id
      and role in ('admin','manager','sales','purchase','production','quality','store','hr','finance')
  )
$$;

-- customers
drop policy if exists "staff read customers" on public.customers;
drop policy if exists "staff update customers" on public.customers;
drop policy if exists "staff write customers" on public.customers;
create policy "staff read customers" on public.customers for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update customers" on public.customers for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write customers" on public.customers for insert to authenticated with check (public.is_staff(auth.uid()));

-- suppliers
drop policy if exists "staff read suppliers" on public.suppliers;
drop policy if exists "staff update suppliers" on public.suppliers;
drop policy if exists "staff write suppliers" on public.suppliers;
create policy "staff read suppliers" on public.suppliers for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update suppliers" on public.suppliers for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write suppliers" on public.suppliers for insert to authenticated with check (public.is_staff(auth.uid()));

-- items
drop policy if exists "staff read items" on public.items;
drop policy if exists "staff update items" on public.items;
drop policy if exists "staff write items" on public.items;
create policy "staff read items" on public.items for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update items" on public.items for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write items" on public.items for insert to authenticated with check (public.is_staff(auth.uid()));

-- sales_orders
drop policy if exists "staff read sales_orders" on public.sales_orders;
drop policy if exists "staff update sales_orders" on public.sales_orders;
drop policy if exists "staff write sales_orders" on public.sales_orders;
create policy "staff read sales_orders" on public.sales_orders for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update sales_orders" on public.sales_orders for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write sales_orders" on public.sales_orders for insert to authenticated with check (public.is_staff(auth.uid()));

-- sales_order_items
drop policy if exists "staff read sales_order_items" on public.sales_order_items;
drop policy if exists "staff update sales_order_items" on public.sales_order_items;
drop policy if exists "staff write sales_order_items" on public.sales_order_items;
create policy "staff read sales_order_items" on public.sales_order_items for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update sales_order_items" on public.sales_order_items for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write sales_order_items" on public.sales_order_items for insert to authenticated with check (public.is_staff(auth.uid()));

-- purchase_orders
drop policy if exists "staff read purchase_orders" on public.purchase_orders;
drop policy if exists "staff update purchase_orders" on public.purchase_orders;
drop policy if exists "staff write purchase_orders" on public.purchase_orders;
create policy "staff read purchase_orders" on public.purchase_orders for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update purchase_orders" on public.purchase_orders for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write purchase_orders" on public.purchase_orders for insert to authenticated with check (public.is_staff(auth.uid()));

-- purchase_order_items
drop policy if exists "staff read purchase_order_items" on public.purchase_order_items;
drop policy if exists "staff update purchase_order_items" on public.purchase_order_items;
drop policy if exists "staff write purchase_order_items" on public.purchase_order_items;
create policy "staff read purchase_order_items" on public.purchase_order_items for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update purchase_order_items" on public.purchase_order_items for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write purchase_order_items" on public.purchase_order_items for insert to authenticated with check (public.is_staff(auth.uid()));

-- boms
drop policy if exists "staff read boms" on public.boms;
drop policy if exists "staff update boms" on public.boms;
drop policy if exists "staff write boms" on public.boms;
create policy "staff read boms" on public.boms for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update boms" on public.boms for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write boms" on public.boms for insert to authenticated with check (public.is_staff(auth.uid()));

-- bom_components
drop policy if exists "staff read bom_components" on public.bom_components;
drop policy if exists "staff update bom_components" on public.bom_components;
drop policy if exists "staff write bom_components" on public.bom_components;
create policy "staff read bom_components" on public.bom_components for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update bom_components" on public.bom_components for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write bom_components" on public.bom_components for insert to authenticated with check (public.is_staff(auth.uid()));

-- work_orders
drop policy if exists "staff read work_orders" on public.work_orders;
drop policy if exists "staff update work_orders" on public.work_orders;
drop policy if exists "staff write work_orders" on public.work_orders;
create policy "staff read work_orders" on public.work_orders for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update work_orders" on public.work_orders for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write work_orders" on public.work_orders for insert to authenticated with check (public.is_staff(auth.uid()));

-- quality_inspections
drop policy if exists "staff read quality_inspections" on public.quality_inspections;
drop policy if exists "staff update quality_inspections" on public.quality_inspections;
drop policy if exists "staff write quality_inspections" on public.quality_inspections;
create policy "staff read quality_inspections" on public.quality_inspections for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update quality_inspections" on public.quality_inspections for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write quality_inspections" on public.quality_inspections for insert to authenticated with check (public.is_staff(auth.uid()));

-- dispatches
drop policy if exists "staff read dispatches" on public.dispatches;
drop policy if exists "staff update dispatches" on public.dispatches;
drop policy if exists "staff write dispatches" on public.dispatches;
create policy "staff read dispatches" on public.dispatches for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update dispatches" on public.dispatches for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write dispatches" on public.dispatches for insert to authenticated with check (public.is_staff(auth.uid()));

-- stock_movements
drop policy if exists "staff read stock_movements" on public.stock_movements;
drop policy if exists "staff update stock_movements" on public.stock_movements;
drop policy if exists "staff write stock_movements" on public.stock_movements;
create policy "staff read stock_movements" on public.stock_movements for select to authenticated using (public.is_staff(auth.uid()));
create policy "staff update stock_movements" on public.stock_movements for update to authenticated using (public.is_staff(auth.uid())) with check (public.is_staff(auth.uid()));
create policy "staff write stock_movements" on public.stock_movements for insert to authenticated with check (public.is_staff(auth.uid()));

-- profiles
drop policy if exists "profiles readable" on public.profiles;
create policy "profiles readable" on public.profiles for select to authenticated using (id = auth.uid() or public.is_staff(auth.uid()));