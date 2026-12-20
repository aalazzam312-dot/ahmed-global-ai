-- Permit the new security audit event names emitted by MFA and lockdown controls.
alter table public.security_logs
  drop constraint if exists security_logs_action_check;

alter table public.security_logs
  add constraint security_logs_action_check
  check (action = any (array[
    'profile_updated',
    'phone_change_requested',
    'phone_verified',
    'phone_removed',
    'phone_send_failed',
    'phone_verify_failed',
    'email_change_requested',
    'password_changed',
    'sign_out_others',
    'sign_out_all_devices',
    'language_changed',
    'mfa_totp_enabled',
    'emergency_lockdown_enabled',
    'emergency_lockdown_disabled'
  ]::text[]));
