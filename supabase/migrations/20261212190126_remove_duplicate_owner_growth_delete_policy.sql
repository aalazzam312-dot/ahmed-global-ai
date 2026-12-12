-- Remove a duplicate permissive DELETE policy and retain one equivalent admin policy.
drop policy if exists owner_growth_leads_admin_delete on public.owner_growth_leads;
drop policy if exists owner_growth_admin_delete on public.owner_growth_leads;
create policy owner_growth_admin_delete
on public.owner_growth_leads for delete to authenticated
using ((select public.is_admin()));
