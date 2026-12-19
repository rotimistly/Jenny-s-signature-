-- Jenny's Signature starter schema. Run in Supabase SQL Editor before enabling live data.
create extension if not exists pgcrypto;
create table if not exists public.categories (
 id uuid primary key default gen_random_uuid(), name text unique not null,
 slug text unique not null, is_visible boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.products (
 id uuid primary key default gen_random_uuid(), sku text unique,
 name text not null, description text not null default '', category_id uuid references public.categories(id),
 price_kobo bigint not null check(price_kobo >= 0), compare_at_price_kobo bigint,
 size_label text, colour text, condition text not null default 'Good',
 stock_quantity integer not null default 0 check(stock_quantity >= 0),
 is_active boolean not null default true, created_at timestamptz not null default now(), updated_at timestamptz not null default now()
);
create table if not exists public.product_images (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id) on delete cascade,
 storage_path text not null, alt_text text not null default '', sort_order integer not null default 0
);
create table if not exists public.site_sections (
 key text primary key, label text not null, is_visible boolean not null default true
);
create table if not exists public.profiles (
 id uuid primary key references auth.users(id) on delete cascade,
 full_name text, phone text, created_at timestamptz not null default now()
);
create table if not exists public.admin_users (
 user_id uuid primary key references auth.users(id) on delete cascade,
 role text not null check(role in ('owner','manager','catalogue','fulfilment')),
 created_at timestamptz not null default now()
);
create table if not exists public.addresses (
 id uuid primary key default gen_random_uuid(), user_id uuid not null references auth.users(id),
 recipient_name text not null, phone text not null, state text not null, city text not null,
 street_address text not null, landmark text, created_at timestamptz not null default now()
);
create table if not exists public.orders (
 id uuid primary key default gen_random_uuid(), order_number text unique not null,
 user_id uuid references auth.users(id), customer_name text not null, customer_email text not null,
 customer_phone text not null, delivery_address jsonb not null,
 subtotal_kobo bigint not null, delivery_fee_kobo bigint not null default 0,
 discount_kobo bigint not null default 0, total_kobo bigint not null,
 payment_status text not null default 'pending' check(payment_status in ('pending','paid','failed','refunded')),
 fulfilment_status text not null default 'placed' check(fulfilment_status in ('placed','processing','ready','shipped','delivered','cancelled','returned')),
 created_at timestamptz not null default now()
);
create table if not exists public.order_items (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id) on delete cascade,
 product_id uuid references public.products(id), product_name text not null, sku text,
 unit_price_kobo bigint not null, quantity integer not null check(quantity > 0), selected_size text
);
create table if not exists public.payments (
 id uuid primary key default gen_random_uuid(), order_id uuid not null references public.orders(id),
 provider text not null, provider_reference text unique not null, amount_kobo bigint not null,
 status text not null default 'pending', verified_at timestamptz, created_at timestamptz not null default now()
);
create table if not exists public.shipments (
 id uuid primary key default gen_random_uuid(), order_id uuid unique not null references public.orders(id),
 carrier text, tracking_number text, status text not null default 'pending', shipped_at timestamptz, delivered_at timestamptz
);
create table if not exists public.inventory_movements (
 id uuid primary key default gen_random_uuid(), product_id uuid not null references public.products(id),
 quantity_change integer not null, reason text not null, order_id uuid references public.orders(id),
 created_at timestamptz not null default now()
);
insert into public.categories(name,slug,is_visible) values
 ('Bum Shorts','bum-shorts',true),('Tops & Crop Tops','tops-crop-tops',true),('Jeans & Trousers','jeans-trousers',true),
 ('Dresses & Skirts','dresses-skirts',true),('Jackets','jackets',true),('Hoodies & Sweaters','hoodies-sweaters',true),
 ('Shoes','shoes',true),('Bags & Accessories','bags-accessories',true),('Girls’ Collection','girls-collection',false)
on conflict(slug) do nothing;
insert into public.site_sections(key,label,is_visible) values
 ('new_arrivals','New Arrivals',true),('featured_finds','Featured Finds',true),('why_shop','Why Shop With Us',true),
 ('customer_reviews','Customer Reviews',true),('newsletter','Newsletter',true)
on conflict(key) do nothing;
-- Enable RLS. Add production policies only after admin role and customer ownership rules are implemented.
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_images enable row level security;
alter table public.site_sections enable row level security;
alter table public.profiles enable row level security;
alter table public.admin_users enable row level security;
alter table public.addresses enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.payments enable row level security;
alter table public.shipments enable row level security;
alter table public.inventory_movements enable row level security;
-- Do not expose service-role credentials in the browser. Add narrowly scoped policies before connecting the live app.
