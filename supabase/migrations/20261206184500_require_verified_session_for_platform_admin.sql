-- Require a verified phone-bound auth session for all platform-owner RLS checks.
-- This protects every policy that relies on public.is_admin(), not just the UI.
create or replace function public.is_admin()
returns boolean
language sql
stable
set search_path = ''
as $function$
  select (select auth.uid()) = 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid
     and private.has_verified_auth_session()
$function$;
