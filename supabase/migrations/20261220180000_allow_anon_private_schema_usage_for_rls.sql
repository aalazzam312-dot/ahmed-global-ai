-- RLS policies call private.has_verified_auth_session through public.is_admin; anon needs schema USAGE, but EXECUTE remains restricted to two boolean helpers.
grant usage on schema private to anon;
