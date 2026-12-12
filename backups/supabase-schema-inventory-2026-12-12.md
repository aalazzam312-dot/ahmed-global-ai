# Supabase schema inventory — 2026-12-12

This is a read-only inventory of the live project schema. It is **not** a database dump, does not contain customer data, and cannot by itself restore the project.

## Project

- Supabase project ref: `ldqyfoydrlktvzgcxiqn`.
- Applied migration ledger: 68 versions (see `supabase/migrations/README.md`).
- Public tables inspected: 35.
- Public tables with RLS enabled: 35/35.
- FORCE ROW LEVEL SECURITY: not enabled on the inspected public tables.
- Performance Advisor warnings: 0.
- Security Advisor: 17 SECURITY DEFINER RPC warnings and 2 Auth configuration warnings; no critical-severity findings.
- Private Storage bucket: `organization-documents`, public=false, 10 MiB maximum, MIME allowlist PDF/DOCX/XLSX/CSV/TXT.

## Public table inventory

| Table | RLS | Policies |
|---|---:|---:|
| addons | on | 4 |
| ai_conversations | on | 5 |
| ai_messages | on | 4 |
| ai_rate_limit_events | on | 1 |
| ai_systems | on | 4 |
| ai_usage | on | 2 |
| audit_logs | on | 3 |
| auth_audit_events | on | 0 |
| bookings | on | 2 |
| channels | on | 2 |
| customers | on | 5 |
| knowledge_base | on | 2 |
| members | on | 5 |
| notifications | on | 5 |
| organizations | on | 4 |
| owner_growth_activities | on | 3 |
| owner_growth_leads | on | 4 |
| owner_growth_search_runs | on | 2 |
| payment_requests | on | 3 |
| payments | on | 5 |
| phone_otp_ip_throttle | on | 0 |
| phone_otp_pending | on | 0 |
| phone_otp_throttle | on | 0 |
| plan_limits | on | 5 |
| plans | on | 4 |
| profiles | on | 2 |
| public_request_rate_limits | on | 0 |
| public_subscription_request_throttle | on | 0 |
| public_subscription_requests | on | 3 |
| security_logs | on | 3 |
| subscription_addons | on | 5 |
| subscriptions | on | 5 |
| support_access_grants | on | 4 |
| verified_sessions | on | 1 |
| wallet_transactions | on | 5 |

Tables with zero policies are intentionally not directly accessible to anon/authenticated clients; service-side functions manage them. The exact policy definitions are in the live database and were inspected separately.

## Security-sensitive SECURITY DEFINER functions

The live inventory includes the following functions (not a complete DDL export):

- `approve_payment_request`
- `activate_org_subscription`
- `create_customer_workspace_with_trial`
- `get_my_org_ai_usage`
- `has_my_verified_session`
- `link_my_customer_account`
- `read_my_knowledge_base_encrypted`
- `save_my_knowledge_base_encrypted`
- `reserve_org_ai_request`
- `reserve_ai_system_request`
- `finish_ai_request_secure`
- `store_ai_messages_encrypted`
- `read_my_ai_messages_encrypted`
- `save_customer_subscription`
- `renew_subscription_secure`
- `owner_ai_usage_summary`
- `queue_subscription_expiry_notice`
- `private.expire_due_subscriptions`

These functions use `search_path = ''` and should retain explicit user, organization, owner, and verified-session checks. The Security Advisor still flags authenticated-executable SECURITY DEFINER RPCs; the flags require ongoing review, not blind removal of required server-side functions.

## Scheduled jobs

| Job | Schedule (UTC) | Amman time | Active |
|---|---|---|---:|
| ahmed-global-ai-expiry-reminders | `0 6 * * *` | 09:00 daily | yes |
| ahmed-global-ai-expire-subscriptions | `10 6 * * *` | 09:10 daily | yes |

The first scheduled run of the newly created jobs had not yet appeared in `cron.job_run_details` at the time of the inventory. Manual rollback-only SQL tests of both functions passed. Email delivery is not configured/verified.

## Data counts at inventory time

- Customers: 0
- Organizations: 0
- Members: 0
- Subscriptions: 0 (active: 0)
- Payment requests: 0
- Payments: 0
- Wallet transactions: 0
- Notifications: 0
- Active verified sessions: 0
- AI usage rows: 3 historical failed provider attempts; 0 successful real model responses.

All temporary organization/customer/subscription/payment/knowledge test fixtures used during SQL verification were rolled back.

## Recovery limitations

- The repository contains a partial migration source set; 68 migrations are recorded as applied in Supabase, but not all original SQL files are mirrored in GitHub. See `supabase/migrations/README.md`.
- The previous `backups/supabase-public-schema-2026-12-08.md` is an older schema snapshot.
- No full data export, point-in-time restore test, or database-from-zero rebuild was verified.
- Supabase automatic backup availability depends on project plan/settings and was not inspectable through the available actions.
