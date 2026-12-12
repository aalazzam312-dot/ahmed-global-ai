revoke truncate, references, trigger on all tables in schema public from authenticated;

drop policy if exists "platform owner manages addons" on public.addons;
create policy addons_admin_insert on public.addons for insert to authenticated with check ((select public.is_admin()));
create policy addons_admin_update on public.addons for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy addons_admin_delete on public.addons for delete to authenticated using ((select public.is_admin()));

drop policy if exists "ai systems owner manage" on public.ai_systems;
create policy ai_systems_admin_insert on public.ai_systems for insert to authenticated with check ((select public.is_admin()));
create policy ai_systems_admin_update on public.ai_systems for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy ai_systems_admin_delete on public.ai_systems for delete to authenticated using ((select public.is_admin()));

drop policy if exists "customers admin manage" on public.customers;
drop policy if exists "customer read own record" on public.customers;
create policy customers_read_access on public.customers for select to authenticated using (auth_user_id=(select auth.uid()) or (select public.is_admin()));
create policy customers_admin_insert on public.customers for insert to authenticated with check ((select public.is_admin()));
create policy customers_admin_update on public.customers for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy customers_admin_delete on public.customers for delete to authenticated using ((select public.is_admin()));

drop policy if exists "notifications admin manage" on public.notifications;
drop policy if exists "customer read own notifications" on public.notifications;
create policy notifications_read_access on public.notifications for select to authenticated using (
  (select public.is_admin()) or exists (
    select 1 from public.customers c where c.id=notifications.customer_id and c.auth_user_id=(select auth.uid())
  )
);
create policy notifications_admin_insert on public.notifications for insert to authenticated with check ((select public.is_admin()));
create policy notifications_admin_update on public.notifications for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy notifications_admin_delete on public.notifications for delete to authenticated using ((select public.is_admin()));

drop policy if exists "payments admin manage" on public.payments;
drop policy if exists "org members read payments" on public.payments;
create policy payments_read_access on public.payments for select to authenticated using (
  (select public.is_admin()) or (org_id is not null and (select private.is_org_member(payments.org_id,null::text)))
);
create policy payments_admin_insert on public.payments for insert to authenticated with check ((select public.is_admin()));
create policy payments_admin_update on public.payments for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy payments_admin_delete on public.payments for delete to authenticated using ((select public.is_admin()));

drop policy if exists "plan limits owner manage" on public.plan_limits;
create policy plan_limits_admin_insert on public.plan_limits for insert to authenticated with check ((select public.is_admin()));
create policy plan_limits_admin_update on public.plan_limits for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy plan_limits_admin_delete on public.plan_limits for delete to authenticated using ((select public.is_admin()));

drop policy if exists "plans admin manage" on public.plans;
create policy plans_admin_insert on public.plans for insert to authenticated with check ((select public.is_admin()));
create policy plans_admin_update on public.plans for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy plans_admin_delete on public.plans for delete to authenticated using ((select public.is_admin()));

drop policy if exists "profiles admin update" on public.profiles;
drop policy if exists "profiles update own safe fields" on public.profiles;
create policy profiles_update_access on public.profiles for update to authenticated
using ((select public.is_admin()) or id=(select auth.uid()))
with check ((select public.is_admin()) or id=(select auth.uid()));

drop policy if exists "subscription addons owner manage" on public.subscription_addons;
create policy subscription_addons_admin_insert on public.subscription_addons for insert to authenticated with check ((select public.is_admin()));
create policy subscription_addons_admin_update on public.subscription_addons for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy subscription_addons_admin_delete on public.subscription_addons for delete to authenticated using ((select public.is_admin()));

drop policy if exists "subscriptions admin manage" on public.subscriptions;
drop policy if exists "customer read own subscriptions" on public.subscriptions;
drop policy if exists "org members read subscriptions" on public.subscriptions;
create policy subscriptions_read_access on public.subscriptions for select to authenticated using (
  (select public.is_admin())
  or exists (select 1 from public.customers c where c.id=subscriptions.customer_id and c.auth_user_id=(select auth.uid()))
  or (org_id is not null and (select private.is_org_member(subscriptions.org_id,null::text)))
);
create policy subscriptions_admin_insert on public.subscriptions for insert to authenticated with check ((select public.is_admin()));
create policy subscriptions_admin_update on public.subscriptions for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy subscriptions_admin_delete on public.subscriptions for delete to authenticated using ((select public.is_admin()));

drop policy if exists "platform owner manages wallet transactions" on public.wallet_transactions;
create policy wallet_transactions_admin_insert on public.wallet_transactions for insert to authenticated with check ((select public.is_admin()));
create policy wallet_transactions_admin_update on public.wallet_transactions for update to authenticated using ((select public.is_admin())) with check ((select public.is_admin()));
create policy wallet_transactions_admin_delete on public.wallet_transactions for delete to authenticated using ((select public.is_admin()));
