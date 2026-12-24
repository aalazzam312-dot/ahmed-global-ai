create or replace function public.owner_platform_wallet_summary()
returns table (
  currency text,
  gross_captured numeric,
  processing_fees numeric,
  refunds numeric,
  chargebacks numeric,
  payouts numeric,
  pending_net numeric,
  available_net numeric,
  paid_out_net numeric
)
language plpgsql
security definer
set search_path = pg_catalog, private
as $$
begin
  if auth.uid() is null
     or not public.is_admin()
     or not private.has_verified_auth_session() then
    raise exception 'not_authorized' using errcode = '42501';
  end if;

  return query
  select
    l.currency,
    coalesce(sum(case when l.entry_type='payment_captured' then l.amount else 0 end),0)::numeric,
    coalesce(sum(case when l.entry_type='processing_fee' then abs(l.amount) else 0 end),0)::numeric,
    coalesce(sum(case when l.entry_type='refund' then abs(l.amount) else 0 end),0)::numeric,
    coalesce(sum(case when l.entry_type='chargeback' then abs(l.amount) else 0 end),0)::numeric,
    coalesce(sum(case when l.entry_type='payout' then abs(l.amount) else 0 end),0)::numeric,
    coalesce(sum(case when l.settlement_status='pending' then l.amount else 0 end),0)::numeric,
    coalesce(sum(case when l.settlement_status='available' then l.amount else 0 end),0)::numeric,
    coalesce(sum(case when l.settlement_status='paid_out' then l.amount else 0 end),0)::numeric
  from private.platform_wallet_ledger l
  group by l.currency
  order by l.currency;
end;
$$;

revoke all on function public.owner_platform_wallet_summary() from public, anon;
grant execute on function public.owner_platform_wallet_summary() to authenticated;
