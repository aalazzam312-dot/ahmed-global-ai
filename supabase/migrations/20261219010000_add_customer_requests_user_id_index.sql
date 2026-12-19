-- Covers the user_id foreign key on customer_requests.
-- Safe/idempotent: preserves existing rows and policies.
CREATE INDEX IF NOT EXISTS customer_requests_user_id_idx
  ON public.customer_requests (user_id);
