-- Add covering indexes for foreign keys identified by Supabase performance advisors.
-- Safe, additive migration: no rows or existing indexes are modified.
create index if not exists notifications_customer_id_idx
  on public.notifications (customer_id);

create index if not exists notifications_subscription_id_idx
  on public.notifications (subscription_id);

create index if not exists payments_subscription_id_idx
  on public.payments (subscription_id);

create index if not exists security_logs_user_id_idx
  on public.security_logs (user_id);

create index if not exists subscriptions_plan_id_idx
  on public.subscriptions (plan_id);
