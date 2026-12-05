alter table public.profiles
  add column if not exists phone text,
  add column if not exists phone_verified boolean not null default false,
  add column if not exists phone_verified_at timestamptz,
  add column if not exists email_backup text,
  add column if not exists language text not null default 'ar';

create unique index if not exists profiles_phone_unique
  on public.profiles(phone) where phone is not null and phone <> '';

create table if not exists public.security_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  action text not null,
  device text,
  ip inet,
  created_at timestamptz not null default now()
);

alter table public.security_logs drop constraint if exists security_logs_action_check;
alter table public.security_logs add constraint security_logs_action_check
check (action = any (array[
  'profile_updated','phone_change_requested','phone_verified','phone_removed',
  'phone_send_failed','phone_verify_failed','email_change_requested',
  'password_changed','sign_out_others','language_changed'
]));

alter table public.profiles enable row level security;
alter table public.security_logs enable row level security;

drop policy if exists "profiles update own safe fields" on public.profiles;
create policy "profiles update own safe fields" on public.profiles
for update to authenticated
using ((select auth.uid()) = id)
with check ((select auth.uid()) = id);

drop policy if exists "security logs read own" on public.security_logs;
create policy "security logs read own" on public.security_logs
for select to authenticated using ((select auth.uid()) = user_id);

drop policy if exists "security logs insert own" on public.security_logs;
create policy "security logs insert own" on public.security_logs
for insert to authenticated with check ((select auth.uid()) = user_id);

revoke update on public.profiles from authenticated;
grant update (full_name, email_backup, language, updated_at) on public.profiles to authenticated;
revoke update (phone, phone_verified, phone_verified_at) on public.profiles from authenticated;

revoke insert on public.security_logs from authenticated;
grant insert (user_id, action, device) on public.security_logs to authenticated;