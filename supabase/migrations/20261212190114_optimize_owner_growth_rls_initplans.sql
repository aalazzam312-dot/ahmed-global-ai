-- Performance-only rewrite: evaluate auth/admin helpers once per statement.
-- Authorization predicates are unchanged.
drop policy if exists owner_growth_activities_admin_delete on public.owner_growth_activities;
create policy owner_growth_activities_admin_delete
on public.owner_growth_activities for delete to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists owner_growth_activities_admin_insert on public.owner_growth_activities;
create policy owner_growth_activities_admin_insert
on public.owner_growth_activities for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists owner_growth_activities_admin_select on public.owner_growth_activities;
create policy owner_growth_activities_admin_select
on public.owner_growth_activities for select to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));

drop policy if exists owner_growth_admin_insert on public.owner_growth_leads;
create policy owner_growth_admin_insert
on public.owner_growth_leads for insert to authenticated
with check ((select public.is_admin()) and created_by = (select auth.uid()));

drop policy if exists owner_growth_admin_select on public.owner_growth_leads;
create policy owner_growth_admin_select
on public.owner_growth_leads for select to authenticated
using ((select public.is_admin()));

drop policy if exists owner_growth_admin_update on public.owner_growth_leads;
create policy owner_growth_admin_update
on public.owner_growth_leads for update to authenticated
using ((select public.is_admin()))
with check ((select public.is_admin()));

drop policy if exists owner_growth_admin_delete on public.owner_growth_leads;
create policy owner_growth_admin_delete
on public.owner_growth_leads for delete to authenticated
using ((select public.is_admin()));

drop policy if exists owner_growth_search_runs_admin_insert on public.owner_growth_search_runs;
create policy owner_growth_search_runs_admin_insert
on public.owner_growth_search_runs for insert to authenticated
with check (
  created_by = (select auth.uid())
  and exists (
    select 1 from public.profiles p
    where p.id = (select auth.uid()) and p.role = 'admin'
  )
);

drop policy if exists owner_growth_search_runs_admin_select on public.owner_growth_search_runs;
create policy owner_growth_search_runs_admin_select
on public.owner_growth_search_runs for select to authenticated
using (exists (
  select 1 from public.profiles p
  where p.id = (select auth.uid()) and p.role = 'admin'
));
