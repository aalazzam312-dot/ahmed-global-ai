alter table public.public_subscription_requests drop constraint if exists public_subscription_requests_requested_plan_check;
alter table public.public_subscription_requests add constraint public_subscription_requests_requested_plan_check
check (requested_plan = any(array['$400'::text,'$500'::text,'$600'::text,'$700'::text]));
