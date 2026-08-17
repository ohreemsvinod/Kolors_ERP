CREATE TABLE public.store_addresses (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  label text NOT NULL DEFAULT 'Home',
  full_name text NOT NULL,
  phone text NOT NULL,
  address_line text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  pincode text NOT NULL,
  is_default boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.store_addresses TO authenticated;
GRANT ALL ON public.store_addresses TO service_role;

ALTER TABLE public.store_addresses ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Customers manage their own addresses"
ON public.store_addresses FOR ALL TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE TRIGGER store_addresses_touch
BEFORE UPDATE ON public.store_addresses
FOR EACH ROW EXECUTE FUNCTION public.touch_updated_at();

CREATE INDEX store_addresses_user_idx ON public.store_addresses(user_id);