-- Restrict the public AI rate-limit SECURITY DEFINER RPC to trusted Edge Functions.
-- The public-ai-assistant Edge Function calls this RPC using its service_role client.
-- Anonymous and authenticated browser clients must not be able to supply arbitrary IP hashes.
revoke execute on function public.check_public_ai_rate_limit(text, integer, integer) from public, anon, authenticated;
grant execute on function public.check_public_ai_rate_limit(text, integer, integer) to service_role;
