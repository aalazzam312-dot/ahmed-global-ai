-- Keep audit history append-only for browser-authenticated users.
-- Server-side service_role maintenance remains unchanged.
revoke update, delete, truncate, references, trigger
on table public.audit_logs from anon, authenticated;
