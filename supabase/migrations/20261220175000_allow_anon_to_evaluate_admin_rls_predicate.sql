-- Allow anon-scoped RLS policies to evaluate the admin predicate safely.
-- Both functions return false for anon because auth.uid() is NULL; no data is exposed.
grant execute on function private.has_verified_auth_session() to anon;
grant execute on function public.is_admin() to anon;
