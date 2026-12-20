# Backend readiness checkpoint — 2026-12-20

## Work completed in this checkpoint

- Supabase project `ldqyfoydrlktvzgcxiqn` reports `ACTIVE_HEALTHY`.
- Active plans verified:
  - Free Trial 48h: $0, 2 days, 1,500 monthly requests, 1,500,000 monthly tokens, 31 included system IDs.
  - Ordinary: $400/month, 7 included systems, 100 requests, 100,000 tokens.
  - Comprehensive Premium: $700/month, 31 included systems, 1,500 requests, 1,500,000 tokens.
- Found and corrected a mismatch in `plan_limits.allowed_system_ids`: trial had only 3 allowed systems while its plan included 31. It now exactly matches the 31 Premium IDs.
- Verified all 31 IDs included in trial and Premium currently correspond to active rows in `ai_systems`.
- Applied migration `enforce_exact_trial_expiry_in_customer_ai_quota` to ensure both customer quota reservation paths check `trial_expires_at` / `current_period_end` against the current timestamp, not just `end_date >= current_date`.
- Re-read both function definitions after migration and confirmed the exact-expiry checks are present.
- Frontend review confirms the customer workspace passes its active organization ID to `ai-gateway` when a subscription is found; the gateway's organization quota path checks `current_period_end > now()`.

## Findings still blocking readiness

1. **No real customer test data exists:** current database counts are 0 customers, 0 organizations, 0 subscriptions, 0 trial subscriptions, and 0 active subscriptions. This is not a reason to create fake production customers. It means a real signup-to-trial runtime test has not yet occurred.
2. **Owner two-step verification mismatch:** owner frontend `app.js` currently bypasses its phone OTP gate (comment: disabled by owner request), while sensitive database RPCs call `private.has_verified_auth_session()`. The database currently has 0 verified-session rows for the owner account. Consequently, owner login may load the dashboard while privileged actions that require a verified session can fail. Do not weaken database checks to hide this.
3. **Twilio phone verification is not proven configured:** `send-phone-code` returns HTTP 503 when Twilio Verify secrets are absent. The user previously reported “Twilio Verify is not configured”. No real SMS/WhatsApp send-and-verify test has been performed in this checkpoint.
4. **Supabase security advisor findings require review:** 12 RLS-enabled internal tables have no policies (likely service-role-only tables; verify every access path), and security-definer RPCs are executable by authenticated users. Several contain explicit admin/session checks, but each exposed function still needs review. The public rate-limit RPC is intentionally anon-callable but should be treated as an exposed surface.
5. **AI provider runtime is not verified:** edge functions are deployed and active, but provider credentials, billing/credits, and a successful live inference request have not been verified.


6. **Owner dashboard data visibility is also affected:** the `require_two_step_verification` RLS policies are explicitly RESTRICTIVE on protected tables (including customers, organizations, subscriptions, payments, AI usage and messages). Since the owner frontend currently bypasses the phone gate and the owner has 0 valid verified-session rows, protected dashboard queries can return no rows even though email/password login succeeds. Keep the restrictive policies; resolve the owner verification path rather than weakening tenant security.

## Important deployment / testing boundary

Edge Function status `ACTIVE` and database function definitions do not prove successful live auth, OTP delivery, provider inference, or a full customer workflow. Do not mark the platform 100% ready or begin payment/payout gateway work until the blockers above and the remaining end-to-end tests are resolved.

## Payment / payout phase

Not started. No gateway credentials, paid service, or payment provider has been added as part of this checkpoint.
