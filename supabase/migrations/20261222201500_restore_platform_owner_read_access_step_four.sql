-- Applied to production: restore_platform_owner_read_access_step_four
-- Reverses only the prior privacy-hardening step 4, restoring owner read visibility.
begin;
drop policy if exists "orgs read own or org members only" on public.organizations;
create policy "orgs read own or platform owner" on public.organizations
for select to authenticated
using (
  owner_user_id=(select auth.uid())
  or (select public.is_admin())
  or (select private.is_org_member(organizations.id,null::text))
);
create policy "bookings platform owner read" on public.bookings
for select to authenticated
using ((select public.is_admin()));
create policy "customer requests platform owner read" on public.customer_requests
for select to authenticated
using ((select public.is_admin()));
drop policy if exists "ai conversations creator only" on public.ai_conversations;
create policy "ai conversations own read" on public.ai_conversations
for select to authenticated
using (user_id=(select auth.uid()) or (select public.is_admin()));
commit;
