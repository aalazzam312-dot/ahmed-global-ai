begin;

-- The verified platform owner manages booking status from the owner inbox.
-- Keep tenant-member updates governed by the existing membership policy.
create policy bookings_update_verified_platform_owner
  on public.bookings
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

commit;
