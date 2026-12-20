-- Public status RPC only delegates to a fixed, read-only private SECURITY DEFINER helper.
-- Keep the API wrapper SECURITY INVOKER to avoid an unnecessary exposed SECURITY DEFINER function.
create or replace function public.is_platform_lockdown_active()
returns boolean
language sql
stable
security invoker
set search_path = ''
as $lockstatus$
  select private.is_platform_lockdown_active();
$lockstatus$;
revoke all on function public.is_platform_lockdown_active() from public;
grant execute on function public.is_platform_lockdown_active() to anon, authenticated, service_role;
