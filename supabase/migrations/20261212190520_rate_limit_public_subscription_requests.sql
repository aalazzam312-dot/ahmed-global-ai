create table if not exists public.public_subscription_request_throttle (
  contact_hash text primary key check (contact_hash ~ '^[a-f0-9]{64}$'),
  window_started_at timestamptz not null default now(),
  request_count integer not null default 0 check (request_count >= 0)
);
alter table public.public_subscription_request_throttle enable row level security;
revoke all on table public.public_subscription_request_throttle from anon, authenticated;

create or replace function private.enforce_public_subscription_request_limit()
returns trigger
language plpgsql
security definer
set search_path = ''
as $function$
declare
  v_hash text;
  v_count integer;
begin
  v_hash := encode(extensions.digest(lower(btrim(coalesce(new.contact,''))), 'sha256'), 'hex');
  delete from public.public_subscription_request_throttle
   where window_started_at < now() - interval '1 day';
  insert into public.public_subscription_request_throttle(contact_hash,window_started_at,request_count)
  values(v_hash,now(),1)
  on conflict(contact_hash) do update
    set request_count = case
      when public.public_subscription_request_throttle.window_started_at < now() - interval '10 minutes' then 1
      else public.public_subscription_request_throttle.request_count + 1
    end,
    window_started_at = case
      when public.public_subscription_request_throttle.window_started_at < now() - interval '10 minutes' then now()
      else public.public_subscription_request_throttle.window_started_at
    end
  returning request_count into v_count;
  if v_count > 3 then raise exception 'request_rate_limit_exceeded'; end if;
  return new;
end;
$function$;
revoke all on function private.enforce_public_subscription_request_limit() from public, anon, authenticated;
drop trigger if exists public_subscription_requests_rate_limit on public.public_subscription_requests;
create trigger public_subscription_requests_rate_limit
before insert on public.public_subscription_requests
for each row execute function private.enforce_public_subscription_request_limit();
