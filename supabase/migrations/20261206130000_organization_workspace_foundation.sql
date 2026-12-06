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

-- Allow organization subscriptions/payments that are not tied to legacy customer rows.
alter table public.subscriptions alter column customer_id drop not null;
alter table public.payments alter column customer_id drop not null;

-- Reserve monthly AI capacity per organization under a transaction-scoped lock.
create or replace function public.reserve_org_ai_request(
 p_org_id uuid,p_model text,p_feature text,p_reserved_tokens integer,p_system_id uuid
)
returns jsonb language plpgsql security definer set search_path = ''
as $function$
declare
 v_uid uuid:=auth.uid(); v_subscription_id uuid; v_plan_id uuid;
 v_request_limit integer; v_token_limit integer; v_allowed uuid[];
 v_requests bigint; v_tokens bigint; v_usage_id uuid;
begin
 if v_uid is null then raise exception 'authentication_required'; end if;
 if p_org_id is null or p_system_id is null then raise exception 'invalid_request'; end if;
 if p_reserved_tokens is null or p_reserved_tokens<1 or p_reserved_tokens>10000 then raise exception 'invalid_reserved_tokens'; end if;
 if not exists(select 1 from public.members m where m.org_id=p_org_id and m.user_id=v_uid) then raise exception 'organization_access_denied'; end if;
 perform pg_catalog.pg_advisory_xact_lock(pg_catalog.hashtextextended(p_org_id::text,0));
 select s.id,p.id,p.ai_monthly_request_limit,coalesce(p.monthly_ai_limit,p.ai_monthly_token_limit),p.included_system_ids
 into v_subscription_id,v_plan_id,v_request_limit,v_token_limit,v_allowed
 from public.subscriptions s join public.plans p on p.id=s.plan_id
 where s.org_id=p_org_id and s.status='active' and p.is_active=true
 and (s.current_period_end>now() or (s.current_period_end is null and s.end_date>=current_date))
 order by coalesce(s.current_period_end,s.end_date::timestamptz) desc limit 1;
 if v_subscription_id is null then raise exception 'active_subscription_required'; end if;
 if v_allowed is null or not (p_system_id=any(v_allowed)) then raise exception 'ai_system_not_in_plan'; end if;
 select count(*),coalesce(sum(u.tokens_in+u.tokens_out+u.reserved_tokens),0)
 into v_requests,v_tokens from public.ai_usage u
 where u.org_id=p_org_id and u.created_at>=date_trunc('month',now()) and u.status in ('reserved','completed');
 if v_request_limit is not null and v_requests>=v_request_limit then raise exception 'monthly_request_limit_reached'; end if;
 if v_token_limit is not null and v_tokens+p_reserved_tokens>v_token_limit then raise exception 'monthly_token_limit_reached'; end if;
 insert into public.ai_usage(user_id,customer_id,subscription_id,model,status,reserved_tokens,feature,system_id,org_id)
 values(v_uid,null,v_subscription_id,left(coalesce(p_model,'unknown'),120),'reserved',p_reserved_tokens,left(coalesce(p_feature,'assistant'),80),p_system_id,p_org_id)
 returning id into v_usage_id;
 return jsonb_build_object('usage_id',v_usage_id,'subscription_id',v_subscription_id,'request_limit',v_request_limit,
 'token_limit',v_token_limit,'requests_used',v_requests+1,'tokens_reserved',v_tokens+p_reserved_tokens);
end
$function$;
revoke all on function public.reserve_org_ai_request(uuid,text,text,integer,uuid) from public,anon;
grant execute on function public.reserve_org_ai_request(uuid,text,text,integer,uuid) to authenticated;

-- Use tightly scoped SECURITY DEFINER membership predicates to avoid RLS recursion.
create schema if not exists private;
revoke all on schema private from public,anon,authenticated;
grant usage on schema private to authenticated;
create or replace function private.is_org_member(p_org_id uuid,p_role text default null)
returns boolean language sql stable security definer set search_path=''
as $function$
 select auth.uid() is not null and exists(
  select 1 from public.members m where m.org_id=p_org_id and m.user_id=auth.uid()
   and (p_role is null or m.role=p_role)
 )
$function$;
create or replace function private.is_org_owner(p_org_id uuid)
returns boolean language sql stable security definer set search_path=''
as $function$
 select auth.uid() is not null and exists(
  select 1 from public.organizations o where o.id=p_org_id and o.owner_user_id=auth.uid()
 )
$function$;
revoke all on function private.is_org_member(uuid,text) from public,anon;
revoke all on function private.is_org_owner(uuid) from public,anon;
grant execute on function private.is_org_member(uuid,text) to authenticated;
grant execute on function private.is_org_owner(uuid) to authenticated;

drop policy if exists "orgs read own or platform owner" on public.organizations;
create policy "orgs read own or platform owner" on public.organizations for select to authenticated using(
 owner_user_id=(select auth.uid()) or (select public.is_admin()) or (select private.is_org_member(id,null))
);
drop policy if exists "org admins update org" on public.organizations;
create policy "org admins update org" on public.organizations for update to authenticated
using(owner_user_id=(select auth.uid()) or (select private.is_org_member(id,'customer_admin')))
with check(owner_user_id=(select auth.uid()) or (select private.is_org_member(id,'customer_admin')));
drop policy if exists "first org admin or org admin adds members" on public.members;
create policy "first org admin or org admin adds members" on public.members for insert to authenticated with check(
 (user_id=(select auth.uid()) and role='customer_admin' and (select private.is_org_owner(org_id)))
 or (role='customer_user' and (select private.is_org_member(org_id,'customer_admin')))
);
drop policy if exists "org admins update member roles" on public.members;
create policy "org admins update member roles" on public.members for update to authenticated
using((select private.is_org_member(org_id,'customer_admin')))
with check(role='customer_user' and (select private.is_org_member(org_id,'customer_admin')));
drop policy if exists "org admins remove members" on public.members;
create policy "org admins remove members" on public.members for delete to authenticated using(
 user_id<>(select auth.uid()) and (select private.is_org_member(org_id,'customer_admin'))
);
drop policy if exists "subscription addons org read" on public.subscription_addons;
create policy "subscription addons org read" on public.subscription_addons for select to authenticated using(
 (select public.is_admin()) or exists(select 1 from public.subscriptions s
 where s.id=subscription_addons.subscription_id and (select private.is_org_member(s.org_id,null)))
);
drop policy if exists "org members read wallet transactions" on public.wallet_transactions;
create policy "org members read wallet transactions" on public.wallet_transactions for select to authenticated using(
 (select public.is_admin()) or (select private.is_org_member(org_id,null))
);
drop policy if exists "org members manage knowledge base" on public.knowledge_base;
create policy "org members manage knowledge base" on public.knowledge_base for all to authenticated
using((select private.is_org_member(org_id,null))) with check((select private.is_org_member(org_id,null)));
drop policy if exists "org members manage channels" on public.channels;
create policy "org members manage channels" on public.channels for all to authenticated
using((select private.is_org_member(org_id,'customer_admin'))) with check((select private.is_org_member(org_id,'customer_admin')));
drop policy if exists "org members manage bookings" on public.bookings;
create policy "org members manage bookings" on public.bookings for all to authenticated
using((select private.is_org_member(org_id,null))) with check((select private.is_org_member(org_id,null)));
drop policy if exists "org members and owner read audit logs" on public.audit_logs;
create policy "org members and owner read audit logs" on public.audit_logs for select to authenticated using(
 (select public.is_admin()) or actor_id=(select auth.uid()) or (select private.is_org_member(org_id,null))
);
drop policy if exists "authenticated insert own audit logs" on public.audit_logs;
create policy "authenticated insert own audit logs" on public.audit_logs for insert to authenticated with check(
 actor_id=(select auth.uid()) and (org_id is null or (select private.is_org_member(org_id,null)))
);
drop policy if exists "org members read subscriptions" on public.subscriptions;
create policy "org members read subscriptions" on public.subscriptions for select to authenticated using(
 org_id is not null and (select private.is_org_member(org_id,null))
);
drop policy if exists "org members read payments" on public.payments;
create policy "org members read payments" on public.payments for select to authenticated using(
 org_id is not null and (select private.is_org_member(org_id,null))
);

-- Atomic owner-only activation of an organization subscription after manual payment verification.
create or replace function public.activate_org_subscription(
 p_org_id uuid,p_plan_id uuid,p_start_date date,p_end_date date,
 p_payment_method text,p_payment_reference text,p_payment_verified boolean
)
returns jsonb language plpgsql security definer set search_path=''
as $function$
declare v_plan public.plans%rowtype; v_subscription_id uuid; v_payment_id uuid;
begin
 if auth.uid() is null or not public.is_admin() then raise exception 'admin_required'; end if;
 if p_payment_verified is distinct from true then raise exception 'payment_not_verified'; end if;
 if p_start_date is null or p_end_date is null or p_end_date<p_start_date then raise exception 'invalid_subscription_dates'; end if;
 if coalesce(length(trim(p_payment_method)),0)<2 then raise exception 'payment_method_required'; end if;
 select * into v_plan from public.plans where id=p_plan_id and is_active=true for share;
 if not found then raise exception 'active_plan_required'; end if;
 perform 1 from public.organizations where id=p_org_id for update;
 if not found then raise exception 'organization_not_found'; end if;
 if exists(select 1 from public.subscriptions s where s.org_id=p_org_id and s.status='active'
  and coalesce(s.current_period_end,s.end_date::timestamptz)>=now()) then raise exception 'active_subscription_exists'; end if;
 insert into public.subscriptions(customer_id,org_id,plan_id,status,start_date,end_date,price,currency,current_period_end)
 values(null,p_org_id,p_plan_id,'active',p_start_date,p_end_date,v_plan.price,v_plan.currency,(p_end_date+1)::timestamptz)
 returning id into v_subscription_id;
 insert into public.payments(customer_id,org_id,subscription_id,amount,currency,status,method,reference,paid_at)
 values(null,p_org_id,v_subscription_id,v_plan.price,v_plan.currency,'paid',left(trim(p_payment_method),80),
  nullif(left(trim(coalesce(p_payment_reference,'')),160),''),now()) returning id into v_payment_id;
 update public.organizations set status='active' where id=p_org_id;
 insert into public.audit_logs(actor_id,org_id,action,target)
 values(auth.uid(),p_org_id,'org_subscription_activated',v_subscription_id::text);
 return jsonb_build_object('subscription_id',v_subscription_id,'payment_id',v_payment_id,'amount',v_plan.price,'currency',v_plan.currency);
end
$function$;
revoke all on function public.activate_org_subscription(uuid,uuid,date,date,text,text,boolean) from public,anon;
grant execute on function public.activate_org_subscription(uuid,uuid,date,date,text,text,boolean) to authenticated;

-- Add the customer messaging and data-management systems to the catalogue and existing plan entitlements.
insert into public.ai_systems(name_key,description,system_prompt,icon,color,is_active) values
('message_replies','صياغة ردود خدمة العملاء والرسائل التجارية بلغات متعددة.',
'أنت مساعد متخصص في صياغة ردود خدمة العملاء والرسائل التجارية. افهم رسالة العميل، ثم اكتب رداً واضحاً ومهذباً ومختصراً يناسب نبرة الشركة. إذا لم تتوفر معلومة مؤكدة، لا تخترعها؛ اكتب سؤالاً توضيحياً أو اقترح تحويل الحالة لموظف بشري. يمكنك إعداد مسودة رد فقط؛ لا تدّع إرسالها إلى WhatsApp أو Facebook أو Instagram أو البريد ما لم تكن قناة إرسال متصلة ومؤكدة.',
'message-circle','blue',true),
('data_management','تنظيم البيانات واستخراج الحقول وتحويل المعلومات إلى جداول واضحة.',
'أنت مساعد متخصص في تنظيم بيانات الأعمال. استخرج الحقول المطلوبة من النصوص التي يرسلها المستخدم، ونظّمها في جداول واضحة، واكشف القيم الناقصة والتكرارات المحتملة، واقترح تنسيق CSV عند الطلب. لا تدّع أنك قرأت ملفاً لم يرفعه المستخدم أو أنك حفظت بيانات في قاعدة البيانات ما لم تنفذ أداة فعلية ذلك.',
'database','teal',true)
on conflict(name_key) do update set description=excluded.description,system_prompt=excluded.system_prompt,icon=excluded.icon,color=excluded.color,is_active=true;
update public.plan_limits pl set allowed_system_ids=(
 select array_agg(distinct x) from unnest(pl.allowed_system_ids||array[
  (select id from public.ai_systems where name_key='message_replies'),
  (select id from public.ai_systems where name_key='data_management')
 ]::uuid[]) x
);
update public.plans p set included_system_ids=(
 select array_agg(distinct x) from unnest(p.included_system_ids||array[
  (select id from public.ai_systems where name_key='message_replies'),
  (select id from public.ai_systems where name_key='data_management')
 ]::uuid[]) x
);

-- Prevent overlapping pending/confirmed bookings within the same organization.
create extension if not exists btree_gist with schema extensions;
alter table public.bookings drop constraint if exists bookings_no_overlap;
alter table public.bookings add constraint bookings_no_overlap
exclude using gist (org_id with =,tstzrange(starts_at,ends_at,'[)') with &&)
where (status in ('pending','confirmed'));

-- Extend the existing USD price guard to the requested Ultimate tier.
alter table public.plans drop constraint if exists plans_price_usd_range_check;
alter table public.plans add constraint plans_price_usd_range_check
check(currency='USD' and price>=400 and price<=1300);

-- Keep Ultimate inactive until its quota policy is explicitly reviewed by the owner.
insert into public.plans(name,description,price,currency,duration_days,is_active,ai_monthly_request_limit,ai_monthly_token_limit,price_monthly,monthly_ai_limit,included_system_ids)
select 'Ultimate','باقة Ultimate بسعر 1300 دولار شهرياً — غير مفعّلة حتى اعتماد حدود الاستخدام.',1300,'USD',30,false,
 p.ai_monthly_request_limit,p.ai_monthly_token_limit,1300,p.monthly_ai_limit,p.included_system_ids
from public.plans p where p.name='Enterprise' and not exists(select 1 from public.plans x where x.name='Ultimate');
insert into public.plan_limits(plan_id,monthly_token_limit,allowed_system_ids)
select u.id,epl.monthly_token_limit,epl.allowed_system_ids
from public.plans u join public.plans e on e.name='Enterprise'
join public.plan_limits epl on epl.plan_id=e.id where u.name='Ultimate'
on conflict(plan_id) do update set monthly_token_limit=excluded.monthly_token_limit,allowed_system_ids=excluded.allowed_system_ids,updated_at=now();
