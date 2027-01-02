-- New owner growth leads default to the same 24-hour trial period used by activation.
alter table public.owner_growth_leads
  alter column trial_days set default 1;
