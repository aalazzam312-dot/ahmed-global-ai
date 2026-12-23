begin;

-- The owner inbox reads customer_requests through the verified owner session.
-- Allow only the verified platform owner to update request workflow fields.
-- Existing tenant-member INSERT/SELECT policies and restrictive lockdown /
-- two-step-verification policies remain unchanged.
drop policy if exists customer_requests_update_verified_platform_owner
  on public.customer_requests;

create policy customer_requests_update_verified_platform_owner
  on public.customer_requests
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

commit;
