-- Organization workspace foundation and privacy hardening.
-- Safe to re-run: tables/columns/indexes/policies are created idempotently.

alter table public.ai_usage
  alter column customer_id drop not null,
  alter column subscription_id drop not null;

-- Platform owner must not read customer conversation or message contents.
drop policy if exists "ai conversations own read" on public.ai_conversations;
create policy "ai conversations own read" on public.ai_conversations
for select to authenticated using (user_id = (select auth.uid()));
drop policy if exists "ai conversations own insert" on public.ai_conversations;
create policy "ai conversations own insert" on public.ai_conversations
for insert to authenticated with check (user_id = (select auth.uid()));
drop policy if exists "ai conversations own update" on public.ai_conversations;
create policy "ai conversations own update" on public.ai_conversations
for update to authenticated using (user_id = (select auth.uid()))
with check (user_id = (select auth.uid()));
drop policy if exists "ai conversations owner delete" on public.ai_conversations;
drop policy if exists "ai conversations own delete" on public.ai_conversations;
create policy "ai conversations own delete" on public.ai_conversations
for delete to authenticated using (user_id = (select auth.uid()));

drop policy if exists "ai messages own read" on public.ai_messages;
create policy "ai messages own read" on public.ai_messages
for select to authenticated using (exists (
 select 1 from public.ai_conversations c
 where c.id=ai_messages.conversation_id and c.user_id=(select auth.uid())
));
drop policy if exists "ai messages own insert" on public.ai_messages;
create policy "ai messages own insert" on public.ai_messages
for insert to authenticated with check (exists (
 select 1 from public.ai_conversations c
 where c.id=ai_messages.conversation_id and c.user_id=(select auth.uid())
));
drop policy if exists "ai messages owner delete" on public.ai_messages;
drop policy if exists "ai messages own delete" on public.ai_messages;
create policy "ai messages own delete" on public.ai_messages
for delete to authenticated using (exists (
 select 1 from public.ai_conversations c
 where c.id=ai_messages.conversation_id and c.user_id=(select auth.uid())
));

drop policy if exists "customers read own ai usage" on public.ai_usage;
drop policy if exists "users read own ai usage" on public.ai_usage;
create policy "users read own ai usage" on public.ai_usage
for select to authenticated using (user_id=(select auth.uid()));
drop policy if exists "customers update own ai usage" on public.ai_usage;
drop policy if exists "ai usage owner update" on public.ai_usage;
drop policy if exists "users update own ai usage" on public.ai_usage;
create policy "users update own ai usage" on public.ai_usage
for update to authenticated using (user_id=(select auth.uid()))
with check (user_id=(select auth.uid()));

create table if not exists public.organizations (
 id uuid primary key default gen_random_uuid(),
 name text not null check (length(trim(name)) between 2 and 160),
 country text, industry text, language text not null default 'ar',
 owner_user_id uuid not null references auth.users(id) on delete restrict,
 status text not null default 'setup' check (status in ('setup','active','suspended','closed')),
 created_at timestamptz not null default now()
);
create table if not exists public.members (
 org_id uuid not null references public.organizations(id) on delete cascade,
 user_id uuid not null references auth.users(id) on delete cascade,
 role text not null check (role in ('customer_admin','customer_user')),
 created_at timestamptz not null default now(),
 primary key (org_id,user_id)
);
create table if not exists public.addons (
 id uuid primary key default gen_random_uuid(),
 name text not null unique,
 price_monthly numeric(12,2) not null check (price_monthly >= 0),
 currency text not null default 'USD',
 is_active boolean not null default true,
 created_at timestamptz not null default now()
);
create table if not exists public.subscription_addons (
 subscription_id uuid not null references public.subscriptions(id) on delete cascade,
 addon_id uuid not null references public.addons(id) on delete restrict,
 created_at timestamptz not null default now(),
 primary key(subscription_id,addon_id)
);
create table if not exists public.wallet_transactions (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 amount numeric(14,2) not null,
 type text not null check(type in ('credit','debit','refund','adjustment')),
 description text, created_at timestamptz not null default now()
);
create table if not exists public.knowledge_base (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 type text not null, title text not null, content_encrypted text not null,
 created_at timestamptz not null default now()
);
create table if not exists public.channels (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 type text not null,
 status text not null default 'not_connected'
   check(status in ('not_connected','pending','connected','error','disabled')),
 config_encrypted text, created_at timestamptz not null default now(),
 unique(org_id,type)
);
create table if not exists public.bookings (
 id uuid primary key default gen_random_uuid(),
 org_id uuid not null references public.organizations(id) on delete cascade,
 customer_name text not null, contact text,
 starts_at timestamptz not null, ends_at timestamptz not null,
 status text not null default 'pending'
   check(status in ('pending','confirmed','cancelled','completed','no_show')),
 created_at timestamptz not null default now(), check(ends_at > starts_at)
);
create table if not exists public.audit_logs (
 id uuid primary key default gen_random_uuid(),
 actor_id uuid references auth.users(id) on delete set null,
 org_id uuid references public.organizations(id) on delete cascade,
 action text not null, target text, created_at timestamptz not null default now()
);

alter table public.plans add column if not exists price_monthly numeric(12,2);
alter table public.plans add column if not exists monthly_ai_limit integer;
alter table public.plans add column if not exists included_system_ids uuid[] not null default '{}';
update public.plans p set price_monthly=coalesce(p.price_monthly,p.price),
 monthly_ai_limit=coalesce(p.monthly_ai_limit,p.ai_monthly_token_limit)
where p.price_monthly is null or p.monthly_ai_limit is null;
update public.plans p set included_system_ids=pl.allowed_system_ids
from public.plan_limits pl where pl.plan_id=p.id and cardinality(p.included_system_ids)=0;

alter table public.subscriptions add column if not exists org_id uuid references public.organizations(id) on delete set null;
alter table public.subscriptions add column if not exists stripe_subscription_id text;
alter table public.subscriptions add column if not exists current_period_end timestamptz;
alter table public.payments add column if not exists org_id uuid references public.organizations(id) on delete set null;
alter table public.payments add column if not exists stripe_invoice_id text;
alter table public.ai_conversations add column if not exists org_id uuid references public.organizations(id) on delete set null;
alter table public.ai_usage add column if not exists org_id uuid references public.organizations(id) on delete set null;
alter table public.audit_logs add column if not exists org_id uuid references public.organizations(id) on delete cascade;

create index if not exists members_user_org_idx on public.members(user_id,org_id);
create index if not exists subscriptions_org_status_idx on public.subscriptions(org_id,status);
create index if not exists payments_org_created_idx on public.payments(org_id,created_at desc);
create index if not exists ai_usage_org_created_idx on public.ai_usage(org_id,created_at desc);
create index if not exists bookings_org_start_idx on public.bookings(org_id,starts_at);

alter table public.organizations enable row level security;
alter table public.members enable row level security;
alter table public.addons enable row level security;
alter table public.subscription_addons enable row level security;
alter table public.wallet_transactions enable row level security;
alter table public.knowledge_base enable row level security;
alter table public.channels enable row level security;
alter table public.bookings enable row level security;
alter table public.audit_logs enable row level security;

drop policy if exists "orgs read own or platform owner" on public.organizations;
create policy "orgs read own or platform owner" on public.organizations for select to authenticated using (
 owner_user_id=(select auth.uid()) or (select public.is_admin())
 or exists(select 1 from public.members m where m.org_id=organizations.id and m.user_id=(select auth.uid()))
);
drop policy if exists "org owner creates org" on public.organizations;
create policy "org owner creates org" on public.organizations for insert to authenticated
with check(owner_user_id=(select auth.uid()));
drop policy if exists "org admins update org" on public.organizations;
create policy "org admins update org" on public.organizations for update to authenticated
using(owner_user_id=(select auth.uid()) or exists(select 1 from public.members m where m.org_id=organizations.id and m.user_id=(select auth.uid()) and m.role='customer_admin'))
with check(owner_user_id=(select auth.uid()) or exists(select 1 from public.members m where m.org_id=organizations.id and m.user_id=(select auth.uid()) and m.role='customer_admin'));

drop policy if exists "members read self or owner" on public.members;
create policy "members read self or owner" on public.members for select to authenticated
using(user_id=(select auth.uid()) or (select public.is_admin()));
drop policy if exists "first org admin or org admin adds members" on public.members;
create policy "first org admin or org admin adds members" on public.members for insert to authenticated with check (
 (user_id=(select auth.uid()) and role='customer_admin' and exists(select 1 from public.organizations o where o.id=members.org_id and o.owner_user_id=(select auth.uid())))
 or (role='customer_user' and exists(select 1 from public.members me where me.org_id=members.org_id and me.user_id=(select auth.uid()) and me.role='customer_admin'))
);
drop policy if exists "org admins update member roles" on public.members;
create policy "org admins update member roles" on public.members for update to authenticated
using(exists(select 1 from public.members me where me.org_id=members.org_id and me.user_id=(select auth.uid()) and me.role='customer_admin'))
with check(role='customer_user' and exists(select 1 from public.members me where me.org_id=members.org_id and me.user_id=(select auth.uid()) and me.role='customer_admin'));
drop policy if exists "org admins remove members" on public.members;
create policy "org admins remove members" on public.members for delete to authenticated using(
 user_id<>(select auth.uid()) and exists(select 1 from public.members me where me.org_id=members.org_id and me.user_id=(select auth.uid()) and me.role='customer_admin')
);

drop policy if exists "active addons public read" on public.addons;
create policy "active addons public read" on public.addons for select to anon,authenticated using(is_active or (select public.is_admin()));
drop policy if exists "platform owner manages addons" on public.addons;
create policy "platform owner manages addons" on public.addons for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));

drop policy if exists "subscription addons org read" on public.subscription_addons;
create policy "subscription addons org read" on public.subscription_addons for select to authenticated using(
 (select public.is_admin()) or exists(select 1 from public.subscriptions s join public.members m on m.org_id=s.org_id where s.id=subscription_addons.subscription_id and m.user_id=(select auth.uid()))
);
drop policy if exists "subscription addons owner manage" on public.subscription_addons;
create policy "subscription addons owner manage" on public.subscription_addons for all to authenticated using((select public.is_admin())) with check((select public.is_admin()));

drop policy if exists "org members read wallet transactions" on public.wallet_transactions;
create policy "org members read wallet transactions" on public.wallet_transactions for select to authenticated using(
 (select public.is_admin()) or exists(select 1 from public.members m where m.org_id=wallet_transactions.org_id and m.user_id=(select auth.uid()))
);
drop policy if exists "platform owner manages wallet transactions" on public.wallet_transactions;
create policy "platform owner manages wallet transactions" on public.wallet_transactions for all to authenticated
using((select public.is_admin())) with check((select public.is_admin()));

drop policy if exists "org members manage knowledge base" on public.knowledge_base;
create policy "org members manage knowledge base" on public.knowledge_base for all to authenticated
using(exists(select 1 from public.members m where m.org_id=knowledge_base.org_id and m.user_id=(select auth.uid())))
with check(exists(select 1 from public.members m where m.org_id=knowledge_base.org_id and m.user_id=(select auth.uid())));
drop policy if exists "org members manage channels" on public.channels;
create policy "org members manage channels" on public.channels for all to authenticated
using(exists(select 1 from public.members m where m.org_id=channels.org_id and m.user_id=(select auth.uid()) and m.role='customer_admin'))
with check(exists(select 1 from public.members m where m.org_id=channels.org_id and m.user_id=(select auth.uid()) and m.role='customer_admin'));
drop policy if exists "org members manage bookings" on public.bookings;
create policy "org members manage bookings" on public.bookings for all to authenticated
using(exists(select 1 from public.members m where m.org_id=bookings.org_id and m.user_id=(select auth.uid())))
with check(exists(select 1 from public.members m where m.org_id=bookings.org_id and m.user_id=(select auth.uid())));

drop policy if exists "org members and owner read audit logs" on public.audit_logs;
create policy "org members and owner read audit logs" on public.audit_logs for select to authenticated using(
 (select public.is_admin()) or actor_id=(select auth.uid()) or exists(select 1 from public.members m where m.org_id=audit_logs.org_id and m.user_id=(select auth.uid()))
);
drop policy if exists "authenticated insert own audit logs" on public.audit_logs;
create policy "authenticated insert own audit logs" on public.audit_logs for insert to authenticated with check(
 actor_id=(select auth.uid()) and (org_id is null or exists(select 1 from public.members m where m.org_id=audit_logs.org_id and m.user_id=(select auth.uid())))
);

drop policy if exists "org members read subscriptions" on public.subscriptions;
create policy "org members read subscriptions" on public.subscriptions for select to authenticated using(
 org_id is not null and exists(select 1 from public.members m where m.org_id=subscriptions.org_id and m.user_id=(select auth.uid()))
);
drop policy if exists "org members read payments" on public.payments;
create policy "org members read payments" on public.payments for select to authenticated using(
 org_id is not null and exists(select 1 from public.members m where m.org_id=payments.org_id and m.user_id=(select auth.uid()))
);

-- Seed the add-on catalogue requested for launch.
insert into public.addons(name,price_monthly,currency,is_active) values
 ('CRM',80,'USD',true),
 ('الفواتير والمحاسبة',100,'USD',true),
 ('المخزون والمشتريات',90,'USD',true),
 ('الموارد البشرية والرواتب',90,'USD',true),
 ('إدارة الفنادق والمطاعم',150,'USD',true)
on conflict(name) do update set price_monthly=excluded.price_monthly,currency=excluded.currency,is_active=true;

-- Owner receives aggregate AI usage only, never customer message content or per-user rows.
create or replace function public.owner_ai_usage_summary(
 p_from timestamptz default now()-interval '30 days',
 p_to timestamptz default now()
)
returns table(request_count bigint,tokens_in bigint,tokens_out bigint,known_cost numeric,cost_known_requests bigint)
language plpgsql security definer set search_path = ''
as $function$
begin
 if auth.uid() is null or not public.is_admin() then raise exception 'admin_required'; end if;
 return query
 select count(*)::bigint,coalesce(sum(u.tokens_in),0)::bigint,coalesce(sum(u.tokens_out),0)::bigint,
        coalesce(sum(u.cost) filter(where u.cost_known),0)::numeric,
        count(*) filter(where u.cost_known)::bigint
 from public.ai_usage u
 where u.created_at >= coalesce(p_from,now()-interval '30 days')
   and u.created_at < coalesce(p_to,now());
end
$function$;
revoke all on function public.owner_ai_usage_summary(timestamptz,timestamptz) from public,anon;
grant execute on function public.owner_ai_usage_summary(timestamptz,timestamptz) to authenticated;

-- Reduce anonymous privileges; RLS remains the row-level enforcement layer.
revoke all on public.organizations,public.members,public.addons,public.subscription_addons,
 public.wallet_transactions,public.knowledge_base,public.channels,public.bookings,public.audit_logs from anon;
grant select on public.addons to anon,authenticated;

create index if not exists organizations_owner_idx on public.organizations(owner_user_id);
create index if not exists subscription_addons_addon_idx on public.subscription_addons(addon_id);
create index if not exists wallet_transactions_org_created_idx on public.wallet_transactions(org_id,created_at desc);
create index if not exists knowledge_base_org_idx on public.knowledge_base(org_id);
create index if not exists channels_org_idx on public.channels(org_id);
create index if not exists audit_logs_org_created_idx on public.audit_logs(org_id,created_at desc);
