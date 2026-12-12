create table if not exists public.public_request_rate_limits (
  ip_hash text primary key check (ip_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);
alter table public.public_request_rate_limits enable row level security;
revoke all on table public.public_request_rate_limits from anon, authenticated;

create or replace function public.consume_public_request_rate_limit(p_ip_hash text)
returns boolean
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_count integer;
begin
  if (auth.jwt()->>'role') is distinct from 'service_role' then
    raise exception 'service_role_required';
  end if;
  if p_ip_hash !~ '^[a-f0-9]{64}$' then
    raise exception 'invalid_rate_limit_key';
  end if;
  delete from public.public_request_rate_limits
   where window_started_at < now() - interval '1 day';
  insert into public.public_request_rate_limits(ip_hash,window_started_at,request_count)
  values(p_ip_hash,now(),1)
  on conflict(ip_hash) do update
    set request_count = case
      when public.public_request_rate_limits.window_started_at < now() - interval '10 minutes' then 1
      else public.public_request_rate_limits.request_count + 1
    end,
    window_started_at = case
      when public.public_request_rate_limits.window_started_at < now() - interval '10 minutes' then now()
      else public.public_request_rate_limits.window_started_at
    end
  returning request_count into v_count;
  return v_count <= 5;
end;
$function$;
revoke all on function public.consume_public_request_rate_limit(text) from public, anon, authenticated;
grant execute on function public.consume_public_request_rate_limit(text) to service_role;
