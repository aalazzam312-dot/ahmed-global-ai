-- Improve lookup performance for foreign-key joins and AI history.
create index if not exists ai_conversations_system_id_idx on public.ai_conversations(system_id);
create index if not exists ai_usage_subscription_id_idx on public.ai_usage(subscription_id);
create index if not exists payment_requests_plan_id_idx on public.payment_requests(plan_id);
create index if not exists payment_requests_reviewed_by_idx on public.payment_requests(reviewed_by);

-- Avoid duplicate customer rows when approving a second payment request for an existing email.
create or replace function public.approve_payment_request(p_request_id uuid)
returns jsonb
language plpgsql
set search_path = ''
as $function$
declare
  r public.payment_requests%rowtype;
  p public.plans%rowtype;
  c_id uuid;
  sub_id uuid;
  v_customer_count integer;
  today date := (now() at time zone 'Asia/Amman')::date;
begin
  if not public.is_admin() then raise exception 'admin_required'; end if;
  select * into r from public.payment_requests where id = p_request_id for update;
  if not found then raise exception 'request_not_found'; end if;
  if r.status <> 'pending' then raise exception 'request_already_reviewed'; end if;
  select * into p from public.plans where id = r.plan_id and is_active = true;
  if not found then raise exception 'plan_not_active'; end if;
  select count(*) into v_customer_count from public.customers where lower(email) = lower(r.email);
  if v_customer_count > 1 then
    raise exception 'duplicate_customer_email_requires_review';
  elsif v_customer_count = 1 then
    select id into c_id from public.customers where lower(email) = lower(r.email) limit 1 for update;
    update public.customers
      set phone = coalesce(nullif(phone, ''), r.phone),
          country = coalesce(nullif(country, ''), r.country),
          updated_at = now()
      where id = c_id;
  else
    insert into public.customers(full_name, email, phone, country)
    values(r.full_name, lower(r.email), r.phone, r.country)
    returning id into c_id;
  end if;
  insert into public.subscriptions(customer_id, plan_id, status, start_date, end_date, price, currency)
  values(c_id, p.id, 'active', today, today + p.duration_days, p.price, p.currency)
  returning id into sub_id;
  insert into public.payments(customer_id, subscription_id, amount, currency, status, method, reference, paid_at)
  values(c_id, sub_id, p.price, p.currency, 'paid',
    case when r.payment_method = 'orange_money' then 'Orange Money' else 'Bank transfer' end,
    r.transfer_reference, now());
  update public.payment_requests
    set status = 'approved', reviewed_at = now(), reviewed_by = auth.uid()
    where id = r.id;
  return jsonb_build_object('customer_id', c_id, 'subscription_id', sub_id, 'request_id', r.id);
end;
$function$;

-- Lock down function name resolution for privileged RPCs; every object is schema-qualified.
alter function public.check_ai_rate_limit(integer, integer) set search_path = '';
alter function public.create_owner_ai_usage(text, text, uuid) set search_path = '';
alter function public.link_my_customer_account() set search_path = '';
alter function public.reserve_ai_request(text, text, integer) set search_path = '';
alter function public.reserve_ai_system_request(text, text, integer, uuid) set search_path = '';
