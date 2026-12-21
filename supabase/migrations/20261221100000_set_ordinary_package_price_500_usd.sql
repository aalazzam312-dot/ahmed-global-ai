-- Owner-approved commercial pricing update: Ordinary is $500/month; Comprehensive Premium remains $700/month.
-- Preserve the 48-hour free trial and historical inactive plan rows.
update public.plans
set price = 500.00, updated_at = now()
where id = '289a7306-32d4-4758-8aea-36b2c8f2c24c'
  and is_active = true;

alter table public.public_subscription_requests
  drop constraint if exists public_subscription_requests_requested_plan_check;

alter table public.public_subscription_requests
  add constraint public_subscription_requests_requested_plan_check
  check (requested_plan = any (array['$500'::text, '$700'::text])) not valid;
