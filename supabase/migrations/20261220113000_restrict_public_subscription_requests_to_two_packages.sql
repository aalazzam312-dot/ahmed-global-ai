-- Keep the current public subscription form limited to the two approved paid packages.
-- NOT VALID preserves historical owner test requests that used superseded package labels,
-- while PostgreSQL enforces this check for all new and updated rows.
alter table public.public_subscription_requests
  drop constraint if exists public_subscription_requests_requested_plan_check;

alter table public.public_subscription_requests
  add constraint public_subscription_requests_requested_plan_check
  check (requested_plan = any (array['$400'::text, '$700'::text])) not valid;
