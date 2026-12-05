# AHMED GLOBAL AI — schema backup snapshot
Date: 2026-12-06 UTC
Project: ahmed-global-ai
Project ref: ldqyfoydrlktvzgcxiqn
Main branch commit at snapshot: 61a3b384111a8859fb754f23f9d8491fcabdd684
Backup branch: backup/pre-owner-auth-fix-2026-12-06

This is a catalog snapshot (not a full data backup). No rows were exported or modified.

## Applied migrations
- 20261203215733 initial_crm_subscription_schema
- 20261203215801 seed_plans_and_expiry_reminders
- 20261203215912 tighten_function_permissions
- 20261203220215 set_usd_plan_pricing_max_700
- 20261203220233 adjust_all_plans_to_400_700_usd
- 20261205214232 account_settings_profiles_and_security_logs
- 20261205214409 lock_verified_phone_and_security_log_ip
- 20261205220149 phone_verification_audit_and_verified_timestamp
- 20261205220430 restrict_profile_phone_to_server_sync

## Public tables and RLS
All listed public tables have RLS enabled:
- profiles (1 row)
- plans (4 rows)
- customers (0 rows)
- subscriptions (0 rows)
- payments (0 rows)
- notifications (0 rows)
- security_logs (1 row)
- subscription_expiry_queue (view)

## profiles columns
id uuid NOT NULL PK -> auth.users(id)
full_name text NULL
role text NOT NULL DEFAULT 'customer' CHECK role IN ('admin','staff','customer')
created_at timestamptz NOT NULL DEFAULT now()
updated_at timestamptz NOT NULL DEFAULT now()
phone text NULL
phone_verified boolean NOT NULL DEFAULT false
email_backup text NULL
language text NOT NULL DEFAULT 'ar' CHECK language IN ('ar','en')
phone_verified_at timestamptz NULL
Unique partial index: profiles_phone_unique on phone WHERE phone IS NOT NULL AND phone <> ''

## security_logs columns
id uuid NOT NULL DEFAULT gen_random_uuid() PK
user_id uuid NOT NULL -> auth.users(id)
action text NOT NULL CHECK action IN ('profile_updated','phone_change_requested','phone_verified','phone_removed','phone_send_failed','phone_verify_failed','email_change_requested','password_changed','sign_out_others','language_changed')
device text NULL
ip inet NULL
created_at timestamptz NOT NULL DEFAULT now()

## RLS policies
profiles:
- profiles admin update: UPDATE authenticated; USING is_admin(); WITH CHECK is_admin()
- profiles read own or admin: SELECT authenticated; USING id=auth.uid() OR is_admin()
- profiles update own safe fields: UPDATE authenticated; USING/WITH CHECK id=auth.uid()
security_logs:
- security logs insert own: INSERT authenticated; WITH CHECK user_id=auth.uid()
- security logs read own: SELECT authenticated; USING user_id=auth.uid()

## Public helper functions
- public.is_admin(): true only when auth.uid() equals owner UUID c1df177f-aef9-46a6-86df-c7ba4f523964
- public.handle_new_user(): inserts a customer profile on auth.users insert
- public.queue_subscription_expiry_notice(): queues notification two days before subscription end; this is not an SMS/email delivery worker.

## Owner auth snapshot
Owner UUID: c1df177f-aef9-46a6-86df-c7ba4f523964
Owner email: aalazzam312@gmail.com
email_confirmed_at: present (2026-12-05T17:32:56Z)
phone: NULL
phone_confirmed_at: NULL
profile.role: admin
profile.phone: NULL
profile.phone_verified: false
No auth.users or profile rows were deleted or changed by this snapshot.
