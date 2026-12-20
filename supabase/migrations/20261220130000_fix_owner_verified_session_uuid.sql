-- Restore the owner email/password path.
-- The owner UUID must match OWNER_UID in app.js exactly.
-- Previous function used ...c7ba... instead of ...d7ba..., so the
-- owner bypass returned false and consequently public.is_admin() returned false.
create or replace function private.has_verified_auth_session()
returns boolean
language sql
stable
set search_path = ''
as $function$
  select
    (select auth.uid()) = 'c1df177f-aef9-46a6-86df-d7ba4f523964'::uuid
    or exists (
      select 1
      from public.verified_sessions v
      where v.user_id = (select auth.uid())
        and v.session_id = (auth.jwt() ->> 'session_id')
        and v.expires_at > now()
    );
$function$;

comment on function private.has_verified_auth_session() is
'Returns true for the fixed platform owner account or a currently verified session. Owner UUID must match OWNER_UID in app.js.';
