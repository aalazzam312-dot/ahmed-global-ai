# Supabase migration source status

## Important recovery note

The connected Supabase migration ledger currently reports **68 applied migrations**. The GitHub repository contains a partial set of SQL migration files, but not every applied migration has a matching original SQL file in the repository.

The Supabase migration-list action exposes only each applied migration's version and name; it does not return the original SQL body. Therefore, missing historical SQL cannot safely be reconstructed by inventing placeholder migrations. Do not treat this folder as a complete from-zero rebuild until the historical source gap is resolved.

The most important missing historical source groups include:
- Initial CRM/subscription schema and initial plan seeding/pricing (2026-12-03).
- Account settings, security logs, phone verification and phone-field protection (2026-12-05).
- Expiry reminder queue, atomic customer subscription save, payment request schema/approval, AI quota and AI gateway core schema (early 2026-12-06).
- AI message encryption and owner growth/CRM/trial setup (2026-12-06 to 2026-12-07).
- Public subscription request creation (2026-12-07).

## Applied migration ledger (source SQL may be absent)

The versions below are read from Supabase's applied migration ledger on 2026-12-12:

- `20261203215733` — `initial_crm_subscription_schema`
- `20261203215801` — `seed_plans_and_expiry_reminders`
- `20261203215912` — `tighten_function_permissions`
- `20261203220215` — `set_usd_plan_pricing_max_700`
- `20261203220233` — `adjust_all_plans_to_400_700_usd`
- `20261205214232` — `account_settings_profiles_and_security_logs`
- `20261205214409` — `lock_verified_phone_and_security_log_ip`
- `20261205220149` — `phone_verification_audit_and_verified_timestamp`
- `20261205220430` — `restrict_profile_phone_to_server_sync`
- `20261205223916` — `add_missing_foreign_key_indexes`
- `20261206040007` — `automated_subscription_expiry_reminder_queue`
- `20261206040322` — `atomic_customer_subscription_save`
- `20261206040346` — `restrict_expiry_reminder_job_execution`
- `20261206040422` — `improve_expiry_reminder_schedule_reliability`
- `20261206050931` — `create_payment_requests_table`
- `20261206050939` — `secure_payment_requests_and_approval`
- `20261206060936` — `ai_usage_quotas_and_customer_access`
- `20261206061043` — `ai_customer_account_link_and_quota`
- `20261206061309` — `ai_usage_invoker_permissions_hardening`
- `20261206065249` — `ai_gateway_core_schema`
- `20261206065313` — `ai_gateway_rate_limit_and_owner_usage`
- `20261206065327` — `ai_usage_cost_estimation_flag`
- `20261206065446` — `ai_gateway_plan_system_entitlements`
- `20261206075049` — `fix_payment_approval_and_ai_indexes_security`
- `20261206075134` — `harden_ai_rate_limit_parameters`
- `20261206132507` — `encrypt_ai_messages_with_vault_key`
- `20261206144107` — `two_step_auth_verified_sessions_and_rls`
- `20261206144339` — `verified_session_self_read_and_ip_throttle`
- `20261206144651` — `guard_security_definer_rpcs_with_two_step_session`
- `20261206144720` — `secure_subscription_expiry_queue_view`
- `20261206145039` — `protect_plan_limits_with_two_step_session`
- `20261206145111` — `add_global_phone_otp_ip_throttle`
- `20261206145255` — `encrypt_verified_phone_numbers_with_vault_key`
- `20261206180926` — `optimize_verified_sessions_and_fk_indexes`
- `20261206182741` — `require_verified_session_for_platform_admin`
- `20261207134438` — `owner_growth_lead_workspace`
- `20261207135810` — `set_trial_default_to_two_days`
- `20261207135821` — `add_two_day_trial_activation_tracking`
- `20261207135912` — `allow_zero_price_only_for_trial_plan`
- `20261207140858` — `expand_owner_sales_agent_crm_pipeline`
- `20261207141127` — `add_owner_prospect_search_runs`
- `20261207145947` — `enforce_exact_48_hour_owner_trials`
- `20261207224906` — `create_public_subscription_requests`
- `20261212190114` — `optimize_owner_growth_rls_initplans`
- `20261212190126` — `remove_duplicate_owner_growth_delete_policy`
- `20261212190230` — `rate_limit_public_payment_requests`
- `20261212190340` — `reduce_anon_public_table_privileges`
- `20261212190520` — `rate_limit_public_subscription_requests`
- `20261212190820` — `create_private_organization_documents_storage`
- `20261212190919` — `apply_tiered_ai_system_entitlements`
- `20261212191717` — `split_admin_write_policies_and_revoke_unsafe_grants`
- `20261212191942` — `secure_encrypted_organization_knowledge_base_rpcs`
- `20261212192245` — `support_private_file_sources_in_knowledge_base`
- `20261212192651` — `register_twelve_distinct_ai_systems_and_entitlements`
- `20261212192846` — `restrict_public_requests_to_four_active_plans`
- `20261212193428` — `revoke_direct_access_to_legacy_ai_reservation_helpers`
- `20261212194051` — `add_safe_verified_session_status_rpc`
- `20261212194317` — `create_customer_workspace_with_48h_trial`
- `20261212194413` — `fix_org_ai_token_limit_source`
- `20261212194708` — `add_org_member_subscription_usage_summary_rpc`
- `20261212195029` — `link_customer_record_to_trial_workspace`
- `20261212195239` — `attach_existing_paid_subscription_during_workspace_setup`
- `20261212195333` — `match_approved_paid_subscriptions_during_customer_setup`
- `20261212195558` — `attach_manual_payment_approval_to_existing_customer_workspace`
- `20261212200131` — `fix_subscription_period_updates_and_secure_renewal`
- `20261212200241` — `make_subscription_expiry_notifications_idempotent`
- `20261212200255` — `make_subscription_expiry_notifications_idempotent_v2`
- `20261212200550` — `schedule_daily_expiry_reminders_and_subscription_expiration`

## Current practice

- New SQL changes must be committed as numbered files under this directory.
- A migration is not considered reproducible until its SQL file is committed and its post-migration tests pass.
- The existing `backups/supabase-public-schema-2026-12-08.md` is a schema snapshot, not a data backup.
- No complete database data backup/restore drill has been verified from this environment.
