-- Applied to production via Supabase migration: enforce_private_customer_workspaces_no_platform_owner_read
begin;
drop policy if exists "orgs read own or platform owner" on public.organizations;
create policy "orgs read own or org members only"
on public.organizations for select to authenticated
using (
  owner_user_id = (select auth.uid())
  or (select private.is_org_member(organizations.id, null::text))
);
drop policy if exists "bookings_owner_read" on public.bookings;
drop policy if exists "bookings_owner_update" on public.bookings;
drop policy if exists "customer_requests_owner_update" on public.customer_requests;
drop policy if exists "customer_requests_read_member_or_owner" on public.customer_requests;
create policy "customer_requests_read_member_only"
on public.customer_requests for select to authenticated
using ((select private.is_org_member(customer_requests.org_id, null::text)));
drop policy if exists "ai conversations own read" on public.ai_conversations;
create policy "ai conversations creator only"
on public.ai_conversations for select to authenticated
using (user_id = (select auth.uid()));
commit;
