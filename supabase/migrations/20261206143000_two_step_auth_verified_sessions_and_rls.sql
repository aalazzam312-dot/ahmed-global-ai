create table if not exists public.verified_sessions (
  user_id uuid not null references auth.users(id) on delete cascade,
  session_id text not null,
  verified_at timestamptz not null default now(),
  expires_at timestamptz not null,
  primary key (user_id, session_id)
);
alter table public.verified_sessions enable row level security;
revoke all on public.verified_sessions from anon, authenticated;
grant all on public.verified_sessions to service_role;

create table if not exists public.phone_otp_throttle (
  user_id uuid not null references auth.users(id) on delete cascade,
  window_started_at timestamptz not null default now(),
  sends integer not null default 0,
  failed_checks integer not null default 0,
  locked_until timestamptz,
  last_sent_at timestamptz,
  primary key(user_id)
);
alter table public.phone_otp_throttle enable row level security;
revoke all on public.phone_otp_throttle from anon, authenticated;
grant all on public.phone_otp_throttle to service_role;

create table if not exists public.auth_audit_events (
  id bigint generated always as identity primary key,
  user_id uuid,
  event text not null,
  success boolean not null,
  ip inet,
  user_agent text,
  created_at timestamptz not null default now()
);
alter table public.auth_audit_events enable row level security;
revoke all on public.auth_audit_events from anon, authenticated;
grant all on public.auth_audit_events to service_role;

create or replace function private.has_verified_auth_session()
returns boolean language sql stable security invoker set search_path = ''
as $$
 select exists(select 1 from public.verified_sessions v
 where v.user_id=(select auth.uid())
 and v.session_id=(auth.jwt()->>'session_id')
 and v.expires_at>now());
$$;
revoke all on function private.has_verified_auth_session() from public, anon;
grant execute on function private.has_verified_auth_session() to authenticated, service_role;

do $$ declare t text; begin
 foreach t in array array['ai_conversations','ai_messages','ai_usage','audit_logs','bookings','channels','customers','knowledge_base','members','notifications','organizations','payment_requests','payments','plan_limits','profiles','security_logs','subscription_addons','subscriptions','support_access_grants','wallet_transactions']
 loop
  if to_regclass('public.'||t) is not null then
   execute format('drop policy if exists require_two_step_verification on public.%I',t);
   execute format('create policy require_two_step_verification on public.%I as restrictive for all to authenticated using ((select private.has_verified_auth_session())) with check ((select private.has_verified_auth_session()))',t);
  end if;
 end loop;
end $$;
create index if not exists verified_sessions_expiry_idx on public.verified_sessions(expires_at);
create index if not exists auth_audit_events_user_created_idx on public.auth_audit_events(user_id,created_at desc);