-- Restrict server-internal tables and the public rate-limit RPC to trusted server code.
-- Preserve RLS and all service_role access. No rows or tables are deleted.
begin;

revoke all on table
  public.auth_audit_events,
  public.engine_fleet_audit,
  public.engine_fleet_components,
  public.engine_fleet_config,
  public.engine_fleet_health,
  public.engine_fleet_jobs,
  public.phone_otp_ip_throttle,
  public.phone_otp_pending,
  public.phone_otp_throttle,
  public.public_ai_rate_limits,
  public.public_request_rate_limits,
  public.public_subscription_request_throttle
from anon, authenticated;

-- Customer request creation is authenticated and tenant-scoped; there is no anonymous
-- customer-request workflow in the frontend. Keep authenticated member policies intact.
revoke all on table public.customer_requests from anon;

-- RLS does not govern TRUNCATE, and these privileges are not required by browser clients.
revoke truncate, trigger, references on all tables in schema public from anon, authenticated;

-- Stop granting elevated table privileges to future tables created by the migration role.
alter default privileges for role postgres in schema public
  revoke truncate, trigger, references on tables from anon, authenticated;

-- This SECURITY DEFINER rate-limit function is called by public-ai-assistant using
-- the service_role client. Do not expose it as an arbitrary anon/authenticated RPC.
revoke execute on function public.check_public_ai_rate_limit(text, integer, integer)
  from public, anon, authenticated;
grant execute on function public.check_public_ai_rate_limit(text, integer, integer)
  to service_role;

do $verify$
declare
  t text;
begin
  foreach t in array array[
    'auth_audit_events','engine_fleet_audit','engine_fleet_components',
    'engine_fleet_config','engine_fleet_health','engine_fleet_jobs',
    'phone_otp_ip_throttle','phone_otp_pending','phone_otp_throttle',
    'public_ai_rate_limits','public_request_rate_limits',
    'public_subscription_request_throttle'
  ] loop
    if has_table_privilege('anon', 'public.'||t, 'SELECT')
       or has_table_privilege('authenticated', 'public.'||t, 'SELECT')
       or has_table_privilege('anon', 'public.'||t, 'TRUNCATE')
       or has_table_privilege('authenticated', 'public.'||t, 'TRUNCATE') then
      raise exception 'Unexpected API role table privilege remains on %', t;
    end if;
  end loop;
  if has_table_privilege('anon','public.customer_requests','SELECT')
     or has_table_privilege('anon','public.customer_requests','INSERT')
     or has_table_privilege('anon','public.customer_requests','TRUNCATE') then
    raise exception 'Anonymous access remains on customer_requests';
  end if;
  if has_function_privilege('anon','public.check_public_ai_rate_limit(text,integer,integer)','EXECUTE')
     or has_function_privilege('authenticated','public.check_public_ai_rate_limit(text,integer,integer)','EXECUTE')
     or not has_function_privilege('service_role','public.check_public_ai_rate_limit(text,integer,integer)','EXECUTE') then
    raise exception 'Rate-limit RPC grants are not restricted to service_role';
  end if;
end
$verify$;

commit;
