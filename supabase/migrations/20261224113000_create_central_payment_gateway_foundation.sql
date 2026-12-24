-- Central payment gateway foundation for AHMAD GLOBAL AI.
-- Provider credentials and real payment activation remain server-side only.

create schema if not exists private;

create table if not exists private.payment_gateway_checkouts (
  id uuid primary key default gen_random_uuid(),
  plan_id uuid not null references public.plans(id),
  customer_id uuid references public.customers(id),
  customer_email text not null,
  amount numeric(12,2) not null check (amount > 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  provider text not null default 'paytabs',
  provider_checkout_id text,
  provider_transaction_id text,
  checkout_url text,
  status text not null default 'created'
    check (status in ('created','pending','paid','failed','cancelled','expired','refunded')),
  idempotency_key text not null unique,
  paid_at timestamptz,
  expires_at timestamptz,
  metadata jsonb not null default '{}'::jsonb,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint payment_gateway_checkout_provider_id_unique unique (provider, provider_checkout_id)
);

create index if not exists payment_gateway_checkouts_email_created_idx
  on private.payment_gateway_checkouts (lower(customer_email), created_at desc);
create index if not exists payment_gateway_checkouts_status_created_idx
  on private.payment_gateway_checkouts (status, created_at desc);

create table if not exists private.payment_gateway_webhook_events (
  id uuid primary key default gen_random_uuid(),
  provider text not null,
  provider_event_id text not null,
  event_type text not null,
  checkout_id uuid references private.payment_gateway_checkouts(id),
  payload_sha256 text not null check (payload_sha256 ~ '^[a-f0-9]{64}$'),
  signature_verified boolean not null default false,
  processing_status text not null default 'received'
    check (processing_status in ('received','processed','ignored','failed')),
  processed_at timestamptz,
  error_code text,
  created_at timestamptz not null default now(),
  unique (provider, provider_event_id)
);

create table if not exists private.platform_wallet_ledger (
  id uuid primary key default gen_random_uuid(),
  entry_type text not null
    check (entry_type in ('payment_captured','processing_fee','refund','chargeback','payout','adjustment')),
  source_provider text not null,
  source_transaction_id text,
  checkout_id uuid references private.payment_gateway_checkouts(id),
  amount numeric(14,2) not null check (amount <> 0),
  currency text not null check (currency ~ '^[A-Z]{3}$'),
  settlement_status text not null default 'pending'
    check (settlement_status in ('pending','available','paid_out','reversed')),
  description text,
  occurred_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  unique (source_provider, source_transaction_id, entry_type)
);

create index if not exists platform_wallet_ledger_currency_time_idx
  on private.platform_wallet_ledger (currency, occurred_at desc);
create index if not exists platform_wallet_ledger_settlement_idx
  on private.platform_wallet_ledger (settlement_status, currency);

alter table private.payment_gateway_checkouts enable row level security;
alter table private.payment_gateway_webhook_events enable row level security;
alter table private.platform_wallet_ledger enable row level security;

revoke all on private.payment_gateway_checkouts from anon, authenticated, public;
revoke all on private.payment_gateway_webhook_events from anon, authenticated, public;
revoke all on private.platform_wallet_ledger from anon, authenticated, public;

grant all on private.payment_gateway_checkouts to service_role;
grant all on private.payment_gateway_webhook_events to service_role;
grant all on private.platform_wallet_ledger to service_role;
