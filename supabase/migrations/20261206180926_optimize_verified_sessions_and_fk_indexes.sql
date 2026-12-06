-- Optimize the verified-session RLS policy and cover missing foreign-key indexes.
create index if not exists ai_conversations_org_id_idx on public.ai_conversations(org_id);
create index if not exists audit_logs_actor_id_idx on public.audit_logs(actor_id);
create index if not exists support_access_grants_granted_by_idx on public.support_access_grants(granted_by);

alter policy read_own_verified_session on public.verified_sessions
using (
  user_id = (select auth.uid())
  and session_id = ((select auth.jwt()) ->> 'session_id')
  and expires_at > now()
);
