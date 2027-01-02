-- Keep the owner growth trial duration aligned with the 24-hour activation flow.
alter table public.owner_growth_leads
  drop constraint if exists owner_growth_leads_trial_days_check;

alter table public.owner_growth_leads
  add constraint owner_growth_leads_trial_days_check check (trial_days = 1);
