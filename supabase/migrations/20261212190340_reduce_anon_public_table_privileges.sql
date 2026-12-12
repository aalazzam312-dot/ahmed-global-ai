revoke all privileges on all tables in schema public from anon;
grant select on public.plans, public.addons to anon;
grant insert on public.public_subscription_requests to anon;
