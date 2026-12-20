-- Make repeated lockdown enable/disable requests safe and idempotent.
create or replace function public.set_platform_lockdown(p_enabled boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $lock$
begin
  if (select auth.uid()) <> 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid
     or not private.has_verified_auth_session() then
    raise exception 'owner_verified_session_required';
  end if;

  if coalesce(p_enabled, false) and not private.is_platform_lockdown_active() then
    update private.platform_security_state
    set public_buckets_before_lockdown = coalesce(
      (select jsonb_agg(b.id) from storage.buckets b where b.public = true),
      '[]'::jsonb
    )
    where singleton = true;
    update storage.buckets set public = false where public = true;
  elsif not coalesce(p_enabled, false) and private.is_platform_lockdown_active() then
    update storage.buckets b
    set public = true
    where b.id in (
      select jsonb_array_elements_text(s.public_buckets_before_lockdown)
      from private.platform_security_state s
      where s.singleton = true
    );
    update private.platform_security_state
    set public_buckets_before_lockdown = '[]'::jsonb
    where singleton = true;
  end if;

  update private.platform_security_state
  set lockdown_enabled = coalesce(p_enabled, false),
      updated_at = now(),
      updated_by = (select auth.uid())
  where singleton = true;

  insert into public.security_logs(user_id, action, device)
  values (
    (select auth.uid()),
    case when coalesce(p_enabled, false) then 'emergency_lockdown_enabled' else 'emergency_lockdown_disabled' end,
    'owner-console'
  );

  return jsonb_build_object(
    'lockdown_enabled', coalesce(p_enabled, false),
    'updated_at', now()
  );
end;
$lock$;
revoke all on function public.set_platform_lockdown(boolean) from public, anon;
grant execute on function public.set_platform_lockdown(boolean) to authenticated;
