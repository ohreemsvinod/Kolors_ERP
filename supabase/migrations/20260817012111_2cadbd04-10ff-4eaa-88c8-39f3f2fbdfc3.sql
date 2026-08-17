-- ROLES ---------------------------------------------------------------
create type public.app_role as enum ('admin','manager','sales','purchase','production','quality','store','hr','finance','viewer');

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text not null default '',
  email text,
  department text,
  designation text,
  phone text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.user_roles (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  role public.app_role not null,
  created_at timestamptz not null default now(),
  unique (user_id, role)
);

create or replace function public.has_role(_user_id uuid, _role public.app_role)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = _role)
$$;

create or replace function public.has_any_role(_user_id uuid, _roles public.app_role[])
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.user_roles where user_id = _user_id and role = any(_roles))
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = public as $$
declare first_user boolean;
begin
  insert into public.profiles (id, full_name, email)
  values (new.id, coalesce(new.raw_user_meta_data->>'full_name',''), new.email);
  select not exists (select 1 from public.user_roles) into first_user;
  insert into public.user_roles (user_id, role)
  values (new.id, case when first_user then 'admin'::public.app_role else 'viewer'::public.app_role end);
  return new;
end; $$;

create trigger on_auth_user_created after insert on auth.users
for each row execute function public.handle_new_user();

-- MASTERS -------------------------------------------------------------
create table public.customers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, name text not null, contact_person text, phone text, email text,
  gstin text, city text, state text, credit_limit numeric(14,2) not null default 0,
  outstanding numeric(14,2) not null default 0, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.suppliers (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, name text not null, contact_person text, phone text, email text,
  gstin text, city text, state text, payment_terms text, is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.items (
  id uuid primary key default gen_random_uuid(),
  code text not null unique, name text not null,
  category text not null default 'finished_good',
  uom text not null default 'NOS', hsn_code text,
  rate numeric(14,2) not null default 0,
  current_stock numeric(14,3) not null default 0,
  reorder_level numeric(14,3) not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- SALES ---------------------------------------------------------------
create table public.sales_orders (
  id uuid primary key default gen_random_uuid(),
  so_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  order_date date not null default current_date,
  delivery_date date,
  status text not null default 'pending',
  total_amount numeric(14,2) not null default 0,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.sales_order_items (
  id uuid primary key default gen_random_uuid(),
  sales_order_id uuid not null references public.sales_orders(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  quantity numeric(14,3) not null default 1,
  rate numeric(14,2) not null default 0,
  amount numeric(14,2) not null default 0
);

create table public.dispatches (
  id uuid primary key default gen_random_uuid(),
  dispatch_number text not null unique,
  sales_order_id uuid references public.sales_orders(id) on delete set null,
  dispatch_date date not null default current_date,
  vehicle_number text, transporter text, lr_number text,
  status text not null default 'ready',
  remarks text,
  created_at timestamptz not null default now()
);

-- PURCHASE ------------------------------------------------------------
create table public.purchase_orders (
  id uuid primary key default gen_random_uuid(),
  po_number text not null unique,
  supplier_id uuid references public.suppliers(id) on delete set null,
  order_date date not null default current_date,
  expected_date date,
  status text not null default 'pending',
  total_amount numeric(14,2) not null default 0,
  notes text,
  created_by uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table public.purchase_order_items (
  id uuid primary key default gen_random_uuid(),
  purchase_order_id uuid not null references public.purchase_orders(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  quantity numeric(14,3) not null default 1,
  rate numeric(14,2) not null default 0,
  amount numeric(14,2) not null default 0
);

-- INVENTORY -----------------------------------------------------------
create table public.stock_movements (
  id uuid primary key default gen_random_uuid(),
  item_id uuid not null references public.items(id) on delete cascade,
  movement_type text not null default 'in',
  quantity numeric(14,3) not null default 0,
  reference text, notes text,
  moved_at timestamptz not null default now(),
  created_by uuid references auth.users(id) on delete set null
);

-- BOM & PRODUCTION ----------------------------------------------------
create table public.boms (
  id uuid primary key default gen_random_uuid(),
  code text not null unique,
  item_id uuid references public.items(id) on delete set null,
  output_quantity numeric(14,3) not null default 1,
  status text not null default 'active',
  notes text,
  created_at timestamptz not null default now()
);

create table public.bom_components (
  id uuid primary key default gen_random_uuid(),
  bom_id uuid not null references public.boms(id) on delete cascade,
  item_id uuid references public.items(id) on delete set null,
  quantity numeric(14,3) not null default 1,
  wastage_pct numeric(6,2) not null default 0
);

create table public.work_orders (
  id uuid primary key default gen_random_uuid(),
  wo_number text not null unique,
  item_id uuid references public.items(id) on delete set null,
  bom_id uuid references public.boms(id) on delete set null,
  planned_quantity numeric(14,3) not null default 0,
  produced_quantity numeric(14,3) not null default 0,
  start_date date, end_date date,
  priority text not null default 'normal',
  status text not null default 'planned',
  created_at timestamptz not null default now()
);

create table public.quality_inspections (
  id uuid primary key default gen_random_uuid(),
  inspection_number text not null unique,
  work_order_id uuid references public.work_orders(id) on delete set null,
  item_id uuid references public.items(id) on delete set null,
  inspection_type text not null default 'FQC',
  inspected_qty numeric(14,3) not null default 0,
  accepted_qty numeric(14,3) not null default 0,
  rejected_qty numeric(14,3) not null default 0,
  status text not null default 'pending',
  remarks text,
  inspected_on date not null default current_date
);

-- HR ------------------------------------------------------------------
create table public.employees (
  id uuid primary key default gen_random_uuid(),
  emp_code text not null unique, full_name text not null,
  department text, designation text, date_of_joining date,
  monthly_salary numeric(14,2) not null default 0,
  phone text, email text, status text not null default 'active',
  created_at timestamptz not null default now()
);

create table public.leave_requests (
  id uuid primary key default gen_random_uuid(),
  employee_id uuid not null references public.employees(id) on delete cascade,
  leave_type text not null default 'casual',
  from_date date not null, to_date date not null,
  days numeric(5,1) not null default 1,
  reason text, status text not null default 'pending',
  created_at timestamptz not null default now()
);

-- FINANCE -------------------------------------------------------------
create table public.invoices (
  id uuid primary key default gen_random_uuid(),
  invoice_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  sales_order_id uuid references public.sales_orders(id) on delete set null,
  invoice_date date not null default current_date,
  due_date date,
  amount numeric(14,2) not null default 0,
  tax_amount numeric(14,2) not null default 0,
  total_amount numeric(14,2) not null default 0,
  paid_amount numeric(14,2) not null default 0,
  status text not null default 'unpaid',
  created_at timestamptz not null default now()
);

create table public.payments (
  id uuid primary key default gen_random_uuid(),
  payment_number text not null unique,
  direction text not null default 'receipt',
  party_name text not null,
  invoice_id uuid references public.invoices(id) on delete set null,
  amount numeric(14,2) not null default 0,
  mode text not null default 'bank',
  payment_date date not null default current_date,
  notes text,
  created_at timestamptz not null default now()
);

create table public.expenses (
  id uuid primary key default gen_random_uuid(),
  expense_date date not null default current_date,
  category text not null default 'general',
  description text, paid_to text,
  amount numeric(14,2) not null default 0,
  status text not null default 'approved',
  created_at timestamptz not null default now()
);

-- GRANTS + RLS --------------------------------------------------------
grant select on public.user_roles to authenticated;
grant all on public.user_roles to service_role;
alter table public.user_roles enable row level security;
create policy "read own roles" on public.user_roles for select to authenticated using (user_id = auth.uid() or public.has_role(auth.uid(),'admin'));
create policy "admin manage roles" on public.user_roles for all to authenticated using (public.has_role(auth.uid(),'admin')) with check (public.has_role(auth.uid(),'admin'));

grant select, insert, update, delete on public.profiles to authenticated;
grant all on public.profiles to service_role;
alter table public.profiles enable row level security;
create policy "profiles readable" on public.profiles for select to authenticated using (true);
create policy "update own profile" on public.profiles for update to authenticated using (id = auth.uid() or public.has_role(auth.uid(),'admin')) with check (id = auth.uid() or public.has_role(auth.uid(),'admin'));

do $$
declare t text;
  ops text[] := array['customers','suppliers','items','sales_orders','sales_order_items','dispatches',
    'purchase_orders','purchase_order_items','stock_movements','boms','bom_components','work_orders','quality_inspections'];
  hr text[] := array['employees','leave_requests'];
  fin text[] := array['invoices','payments','expenses'];
begin
  foreach t in array ops loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format('create policy "staff read %1$s" on public.%1$I for select to authenticated using (true)', t);
    execute format('create policy "staff write %1$s" on public.%1$I for insert to authenticated with check (auth.uid() is not null)', t);
    execute format('create policy "staff update %1$s" on public.%1$I for update to authenticated using (auth.uid() is not null) with check (auth.uid() is not null)', t);
    execute format($f$create policy "manager delete %1$s" on public.%1$I for delete to authenticated using (public.has_any_role(auth.uid(), array['admin','manager']::public.app_role[]))$f$, t);
  end loop;
  foreach t in array hr loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format($f$create policy "hr access %1$s" on public.%1$I for all to authenticated using (public.has_any_role(auth.uid(), array['admin','hr']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['admin','hr']::public.app_role[]))$f$, t);
  end loop;
  foreach t in array fin loop
    execute format('grant select, insert, update, delete on public.%I to authenticated', t);
    execute format('grant all on public.%I to service_role', t);
    execute format('alter table public.%I enable row level security', t);
    execute format($f$create policy "finance access %1$s" on public.%1$I for all to authenticated using (public.has_any_role(auth.uid(), array['admin','finance','manager']::public.app_role[])) with check (public.has_any_role(auth.uid(), array['admin','finance','manager']::public.app_role[]))$f$, t);
  end loop;
end $$;

-- SEED ----------------------------------------------------------------
insert into public.customers (code,name,contact_person,phone,city,state,gstin,credit_limit,outstanding) values
('CUS-001','Sharma Stationers','Rakesh Sharma','9876543210','Delhi','Delhi','07AABCS1234K1Z5',1500000,318000),
('CUS-002','Vidya Book Depot','Meera Nair','9845012345','Bengaluru','Karnataka','29AACCV5678L1Z2',900000,142500),
('CUS-003','Metro Office Supplies','Imran Qureshi','9822011223','Pune','Maharashtra','27AAGCM8899M1Z8',1200000,268400),
('CUS-004','Sunrise Enterprises','Deepak Patel','9925478899','Ahmedabad','Gujarat','24AAFCS4455N1Z1',600000,74200);

insert into public.suppliers (code,name,contact_person,phone,city,state,payment_terms) values
('SUP-001','Nova Paper Mills','S. Venkat','9840011223','Chennai','Tamil Nadu','30 days'),
('SUP-002','Spiral Wire Co.','Harish Jain','9811223344','Ludhiana','Punjab','45 days'),
('SUP-003','ColorInk Chemicals','Anita Rao','9701122334','Hyderabad','Telangana','15 days'),
('SUP-004','PackWell Cartons','Joseph Mathew','9895566778','Kochi','Kerala','30 days');

insert into public.items (code,name,category,uom,rate,current_stock,reorder_level,hsn_code) values
('FG-001','A4 Notebook 200 Pages','finished_good','NOS',86.00,12400,3000,'4820'),
('FG-002','Executive Diary 2026','finished_good','NOS',420.00,1850,800,'4820'),
('FG-003','School Writing Pad','finished_good','NOS',54.00,9600,2500,'4820'),
('FG-004','Office Box File','finished_good','NOS',132.00,4200,1200,'4820'),
('RM-001','Maplitho Paper 70 GSM','raw_material','KG',92.50,18400,6000,'4802'),
('RM-002','Spiral Wire 12mm','raw_material','KG',148.00,420,900,'7217'),
('RM-003','Offset Printing Ink','raw_material','LTR',310.00,760,250,'3215'),
('PK-001','Corrugated Carton 5-Ply','packaging','NOS',38.00,5400,1500,'4819'),
('PK-002','Shrink Wrap Roll','packaging','KG',176.00,310,120,'3920');

insert into public.employees (emp_code,full_name,department,designation,date_of_joining,monthly_salary,phone,status) values
('EMP-001','Arjun Menon','Production','Plant Manager','2019-04-01',95000,'9847011223','active'),
('EMP-002','Priya Ranganathan','Quality','QA Lead','2020-07-15',68000,'9847022334','active'),
('EMP-003','Sanjay Kulkarni','Sales','Regional Sales Head','2018-01-10',110000,'9847033445','active'),
('EMP-004','Fatima Sheikh','Finance','Accounts Manager','2021-03-05',72000,'9847044556','active'),
('EMP-005','Ravi Teja','Stores','Store Incharge','2022-06-20',42000,'9847055667','active'),
('EMP-006','Neha Gupta','HR','HR Executive','2023-02-01',38000,'9847066778','active');