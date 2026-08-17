CREATE TABLE public.store_products (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_id uuid REFERENCES public.items(id) ON DELETE SET NULL,
  slug text NOT NULL UNIQUE,
  title text NOT NULL,
  subtitle text,
  description text,
  category text NOT NULL DEFAULT 'notebooks',
  badge text,
  price numeric NOT NULL DEFAULT 0,
  mrp numeric NOT NULL DEFAULT 0,
  rating numeric NOT NULL DEFAULT 4.8,
  accent text NOT NULL DEFAULT 'primary',
  is_featured boolean NOT NULL DEFAULT true,
  is_active boolean NOT NULL DEFAULT true,
  sort_order integer NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT ON public.store_products TO anon;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_products TO authenticated;
GRANT ALL ON public.store_products TO service_role;

ALTER TABLE public.store_products ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view active listings" ON public.store_products
  FOR SELECT USING (is_active = true);
CREATE POLICY "Staff can view all listings" ON public.store_products
  FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]));
CREATE POLICY "Staff can create listings" ON public.store_products
  FOR INSERT TO authenticated
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]));
CREATE POLICY "Staff can update listings" ON public.store_products
  FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]));
CREATE POLICY "Admins can delete listings" ON public.store_products
  FOR DELETE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager']::public.app_role[]));

CREATE TABLE public.store_orders (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  order_number text NOT NULL UNIQUE,
  user_id uuid REFERENCES auth.users(id) ON DELETE SET NULL,
  customer_name text NOT NULL,
  email text,
  phone text NOT NULL,
  address_line text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  subtotal numeric NOT NULL DEFAULT 0,
  shipping numeric NOT NULL DEFAULT 0,
  total numeric NOT NULL DEFAULT 0,
  payment_method text NOT NULL DEFAULT 'upi',
  payment_status text NOT NULL DEFAULT 'pending',
  payment_reference text,
  status text NOT NULL DEFAULT 'placed',
  notes text,
  sales_order_id uuid REFERENCES public.sales_orders(id) ON DELETE SET NULL,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_orders TO authenticated;
GRANT ALL ON public.store_orders TO service_role;

ALTER TABLE public.store_orders ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view web orders" ON public.store_orders
  FOR SELECT TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store','finance']::public.app_role[]) OR user_id = auth.uid());
CREATE POLICY "Staff can update web orders" ON public.store_orders
  FOR UPDATE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]));
CREATE POLICY "Admins can delete web orders" ON public.store_orders
  FOR DELETE TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager']::public.app_role[]));

CREATE TABLE public.store_order_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  store_order_id uuid NOT NULL REFERENCES public.store_orders(id) ON DELETE CASCADE,
  store_product_id uuid REFERENCES public.store_products(id) ON DELETE SET NULL,
  item_id uuid REFERENCES public.items(id) ON DELETE SET NULL,
  title text NOT NULL,
  quantity numeric NOT NULL DEFAULT 1,
  rate numeric NOT NULL DEFAULT 0,
  amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_order_items TO authenticated;
GRANT ALL ON public.store_order_items TO service_role;

ALTER TABLE public.store_order_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Staff can view web order lines" ON public.store_order_items
  FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM public.store_orders o WHERE o.id = store_order_id
    AND (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store','finance']::public.app_role[]) OR o.user_id = auth.uid())));
CREATE POLICY "Staff can manage web order lines" ON public.store_order_items
  FOR ALL TO authenticated
  USING (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]))
  WITH CHECK (public.has_any_role(auth.uid(), ARRAY['admin','manager','sales','store']::public.app_role[]));

CREATE OR REPLACE FUNCTION public.touch_updated_at()
RETURNS trigger LANGUAGE plpgsql SET search_path = public AS $$
BEGIN NEW.updated_at = now(); RETURN NEW; END; $$;

CREATE TRIGGER store_products_touch BEFORE UPDATE ON public.store_products
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();
CREATE TRIGGER store_orders_touch BEFORE UPDATE ON public.store_orders
  FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

INSERT INTO public.store_products (item_id, slug, title, subtitle, description, category, badge, price, mrp, accent, sort_order)
VALUES
  ((SELECT id FROM public.items WHERE name ILIKE '%A4 Notebook%' LIMIT 1), 'a4-notebook-200-pages', 'A4 Notebook 200 Pages', 'Single line ruled, hard cover', 'Premium 70 GSM maplitho pages with a durable hard cover. Ideal for students and offices.', 'notebooks', 'BESTSELLER', 149, 179, 'primary', 1),
  ((SELECT id FROM public.items WHERE name ILIKE '%Executive Diary%' LIMIT 1), 'executive-diary-2026', 'Executive Diary 2026', 'Dated, PU leather finish', 'A dated executive diary with ribbon marker, elastic closure and monthly planners.', 'diaries', 'POPULAR', 349, 399, 'gold', 2),
  ((SELECT id FROM public.items WHERE name ILIKE '%School Writing%' LIMIT 1), 'school-writing-pad', 'School Writing Pad', 'A4 exam pad with clip', 'Sturdy exam writing pad with a rigid back board and metal clip.', 'writing-pads', 'VALUE', 79, 99, 'amber', 3),
  ((SELECT id FROM public.items WHERE name ILIKE '%Office Box File%' LIMIT 1), 'premium-office-file', 'Premium Office File', 'Box file with lever arch', 'Heavy duty box file for long-term document storage.', 'office-stationery', 'NEW', 129, 159, 'ember', 4),
  ((SELECT id FROM public.items WHERE name ILIKE '%Maplitho%' LIMIT 1), 'hardbound-long-notebook', 'Hardbound Long Notebook', '320 pages, long size', 'Long-size hardbound register for ledgers, notes and classroom work.', 'notebooks', 'TOP RATED', 229, 259, 'primary', 5),
  (NULL, 'daily-planner-diary', 'Daily Planner Diary', 'Undated daily planner', 'Undated planner with daily goals, priorities and notes sections.', 'diaries', 'TRENDING', 299, 349, 'gold', 6),
  (NULL, 'premium-writing-pad-a4', 'Premium Writing Pad A4', 'Executive writing pad', 'Executive A4 writing pad with 100 tear-off sheets.', 'writing-pads', NULL, 119, 139, 'amber', 7),
  (NULL, 'document-folder-set', 'Document Folder Set', 'Set of 5 folders', 'Set of five clip folders in assorted colours for office filing.', 'office-stationery', 'BUNDLE', 199, 229, 'ember', 8),
  (NULL, 'student-notebook-pack', 'Student Notebook Pack', 'Pack of 6 notebooks', 'Six ruled notebooks of 172 pages each — a full term in one pack.', 'school', 'PACK', 449, 529, 'primary', 9),
  (NULL, 'corporate-custom-notebook', 'Corporate Custom Notebook', 'Branded with your logo', 'Custom printed notebooks with your company logo. Minimum order 100 units.', 'corporate', 'BULK', 259, 299, 'gold', 10),
  (NULL, 'meeting-notebook', 'Meeting Notebook', 'Structured meeting notes', 'Meeting notebook with agenda, attendees and action-point layout.', 'corporate', 'B2B', 189, 219, 'amber', 11),
  (NULL, 'drawing-activity-book', 'Drawing & Activity Book', 'For ages 4-10', 'Thick drawing sheets with activity pages that keep kids engaged.', 'school', 'KIDS', 129, 149, 'ember', 12);