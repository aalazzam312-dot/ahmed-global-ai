create table if not exists public.phone_otp_ip_throttle (
 ip inet primary key,
 window_started_at timestamptz not null default now(),
 sends integer not null default 0
);
alter table public.phone_otp_ip_throttle enable row level security;
revoke all on public.phone_otp_ip_throttle from anon, authenticated;
grant all on public.phone_otp_ip_throttle to service_role;