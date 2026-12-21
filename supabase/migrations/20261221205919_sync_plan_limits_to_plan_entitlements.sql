-- Applied to production via Supabase migration: sync_plan_limits_to_plan_entitlements
update public.plan_limits pl
set monthly_token_limit=p.ai_monthly_token_limit,
    allowed_system_ids=p.included_system_ids,
    updated_at=now()
from public.plans p
where p.id=pl.plan_id
  and (pl.monthly_token_limit is distinct from p.ai_monthly_token_limit
       or pl.allowed_system_ids is distinct from p.included_system_ids);
