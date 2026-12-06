drop policy if exists require_two_step_verification on public.plan_limits;
create policy require_two_step_verification on public.plan_limits as restrictive for all to authenticated
using ((select private.has_verified_auth_session()))
with check ((select private.has_verified_auth_session()));