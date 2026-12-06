grant select on public.verified_sessions to authenticated;
drop policy if exists read_own_verified_session on public.verified_sessions;
create policy read_own_verified_session on public.verified_sessions for select to authenticated
using (user_id=(select auth.uid()) and session_id=(auth.jwt()->>'session_id') and expires_at>now());
alter table public.phone_otp_throttle add column if not exists ip inet;
alter table public.phone_otp_throttle add column if not exists ip_window_started_at timestamptz;
alter table public.phone_otp_throttle add column if not exists ip_sends integer not null default 0;