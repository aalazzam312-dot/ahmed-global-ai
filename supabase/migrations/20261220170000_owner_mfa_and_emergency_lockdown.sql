-- Owner TOTP MFA enforcement and reversible emergency lockdown.
-- Default state is OFF; existing customer access is unchanged until the owner activates lockdown.
create table if not exists private.platform_security_state (
  singleton boolean primary key default true check (singleton),
  lockdown_enabled boolean not null default false,
  updated_at timestamptz not null default now(),
  updated_by uuid,
  public_buckets_before_lockdown jsonb not null default '[]'::jsonb
);
insert into private.platform_security_state(singleton, lockdown_enabled)
values (true, false)
on conflict (singleton) do nothing;

revoke all on private.platform_security_state from public, anon, authenticated;
grant select, insert, update on private.platform_security_state to postgres, service_role;

create or replace function private.is_platform_lockdown_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select s.lockdown_enabled
     from private.platform_security_state s
     where s.singleton = true),
    false
  );
$$;
revoke all on function private.is_platform_lockdown_active() from public, anon, authenticated;
grant execute on function private.is_platform_lockdown_active() to anon, authenticated, service_role;

create or replace function public.is_platform_lockdown_active()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_platform_lockdown_active();
$$;
revoke all on function public.is_platform_lockdown_active() from public;
grant execute on function public.is_platform_lockdown_active() to anon, authenticated, service_role;

-- Owner sessions remain privileged only after AAL2 once a verified TOTP factor exists.
-- Customer verified sessions are denied while emergency lockdown is active.
create or replace function private.has_verified_auth_session()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select case
    when (select auth.uid()) = 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid then
      (
        not exists (
          select 1
          from auth.mfa_factors f
          where f.user_id = (select auth.uid())
            and f.factor_type = 'totp'
            and f.status = 'verified'
        )
        or (select auth.jwt() ->> 'aal') = 'aal2'
      )
    else
      not private.is_platform_lockdown_active()
      and exists (
        select 1
        from public.verified_sessions v
        where v.user_id = (select auth.uid())
          and v.session_id = ((select auth.jwt()) ->> 'session_id')
          and v.expires_at > now()
      )
  end;
$$;

create or replace function public.set_platform_lockdown(p_enabled boolean)
returns jsonb
language plpgsql
security definer
set search_path = ''
as $$
begin
  if (select auth.uid()) <> 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid
     or not private.has_verified_auth_session() then
    raise exception 'owner_verified_session_required';
  end if;

  if coalesce(p_enabled, false) then
    update private.platform_security_state
    set public_buckets_before_lockdown = coalesce(
      (select jsonb_agg(b.id) from storage.buckets b where b.public = true),
      '[]'::jsonb
    )
    where singleton = true;
    update storage.buckets set public = false where public = true;
  else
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
$$;
revoke all on function public.set_platform_lockdown(boolean) from public, anon;
grant execute on function public.set_platform_lockdown(boolean) to authenticated;

-- Restrictive policies apply to every currently RLS-protected public table.
-- They preserve owner access and block anon/authenticated access while lockdown is active.
do $lockdown$
declare
  r record;
begin
  for r in
    select tablename
    from pg_tables
    where schemaname = 'public'
      and rowsecurity = true
  loop
    execute format('drop policy if exists platform_emergency_lockdown on public.%I', r.tablename);
    execute format(
      'create policy platform_emergency_lockdown on public.%I as restrictive for all to anon, authenticated using ((not private.is_platform_lockdown_active()) or (select auth.uid()) = %L::uuid) with check ((not private.is_platform_lockdown_active()) or (select auth.uid()) = %L::uuid)',
      r.tablename,
      'c1df177f-aef9-46a6-86df-c7ba4f523964',
      'c1df177f-aef9-46a6-86df-c7ba4f523964'
    );
  end loop;
end;
$lockdown$;

-- Also gate private/public object storage access while lockdown is active.
drop policy if exists platform_emergency_lockdown on storage.objects;
create policy platform_emergency_lockdown
on storage.objects as restrictive
for all to anon, authenticated
using (
  (not private.is_platform_lockdown_active())
  or (select auth.uid()) = 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid
)
with check (
  (not private.is_platform_lockdown_active())
  or (select auth.uid()) = 'c1df177f-aef9-46a6-86df-c7ba4f523964'::uuid
);

comment on table private.platform_security_state is
  'Single-row owner-controlled emergency lockdown state; service-role and owner-only control.';
