-- Jenny's Signature: two-way customer conversations and browser push subscriptions
create table if not exists public.customer_messages (
 id uuid primary key default gen_random_uuid(),
 customer_account_id uuid not null references public.customer_login_accounts(id) on delete cascade,
 sender text not null check (sender in ('admin','customer')),
 body text not null check (char_length(body) between 1 and 2000),
 read_at timestamptz,
 created_at timestamptz not null default now()
);
create index if not exists customer_messages_account_created_idx on public.customer_messages(customer_account_id, created_at);
create table if not exists public.customer_push_subscriptions (
 id uuid primary key default gen_random_uuid(),
 customer_account_id uuid not null references public.customer_login_accounts(id) on delete cascade,
 endpoint text not null unique,
 p256dh text not null,
 auth text not null,
 created_at timestamptz not null default now(),
 updated_at timestamptz not null default now()
);
create index if not exists customer_push_subscriptions_account_idx on public.customer_push_subscriptions(customer_account_id);
alter table public.customer_messages enable row level security;
alter table public.customer_push_subscriptions enable row level security;
