alter table public.profiles add column if not exists phone_verified_at timestamptz;

alter table public.security_logs drop constraint if exists security_logs_action_check;
alter table public.security_logs add constraint security_logs_action_check
check (action = any (array[
  'profile_updated','phone_change_requested','phone_verified','phone_removed',
  'phone_send_failed','phone_verify_failed','email_change_requested',
  'password_changed','sign_out_others','language_changed'
]));

alter table public.security_logs enable row level security;
drop policy if exists "security logs read own" on public.security_logs;
create policy "security logs read own" on public.security_logs
for select to authenticated using ((select auth.uid()) = user_id);
drop policy if exists "security logs insert own" on public.security_logs;
create policy "security logs insert own" on public.security_logs
for insert to authenticated with check ((select auth.uid()) = user_id);
revoke insert on public.security_logs from authenticated;
grant insert (user_id, action, device) on public.security_logs to authenticated;

revoke update on public.profiles from authenticated;
grant update (full_name, email_backup, language, updated_at) on public.profiles to authenticated;
revoke update (phone, phone_verified, phone_verified_at) on public.profiles from authenticated;