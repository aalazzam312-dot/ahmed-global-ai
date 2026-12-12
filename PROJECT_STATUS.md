# AHMAD GLOBAL AI — Project Status

Updated: 2026-12-12 (UTC) — ongoing implementation

## Current deployment baseline (Phase 0)
- Repository: `aalazzam312-dot/ahmed-global-ai`
- Default branch: `main`; GitHub repository is public.
- Latest owner-login privacy changes: commits `018e58391e01c4999f1391383d0b4a14a0dd6baa` and `3b66ccb1a605ddc087a30e219a3d1f0b24e873f6`.
- GitHub Actions deployment run #335 (`49012436414`) and run #341 (`49013574934`) completed with conclusion `success`; run #341 deployed commit `2b10b1625320a522b0ffc06d1b8ab9fbc401ea62`, including the versioned cache references. The latest public pricing-page change is newer and requires its own workflow completion check.
- The deployment workflow source path could not be retrieved by the available GitHub file API during this run. Repository README states Pages deploys from `main` and the repository root.
- GitHub Actions reported `Pages deployment: success` and emitted the public Pages URL. Direct HTTP verification from this execution environment still failed at DNS resolution, so response bytes were not independently fetched.
- Versioned cache references were added to the owner console (`app.js` + `styles.css`), customer workspace (`workspace.js`), and subscription page (`checkout.js` + `styles.css`). The latest deployment for these cache changes is pending/needs final status check; live HTTP response remains unverified due DNS failure from this runtime.
- README.md already exists and documents the current Pages/Supabase architecture and external setup prerequisites.

## Phase 1 — Owner authentication
### Completed / verified from source or database
- Owner profile exists with role `admin`; its Auth email is confirmed and a password credential exists. Supabase logs show a password-authenticated session and token refresh, but the verified-session table currently has **zero active owner verified sessions** and no recorded phone verification; therefore the required second-factor gate is not currently proven active.
- Owner email was removed from hard-coded public frontend constants and prefilled login input in commits above.
- Login screen email OTP and password recovery controls were exposed in earlier commit `520fa67ae0f472f6f128fc2f520623b00401f6`.
- Password recovery redirect points to the owner console (commit `fc06a98a7ac23cc086caf727ae7079c07309841d`).
### Not tested / blocked
- Supabase logs show a password-authenticated owner session, token refresh, and an accepted recovery request. No live browser test of OTP completion, recovery completion, 5-attempt lockout, session expiry, owner route guard, or non-owner denial. Owner `security_logs` contain 7 historical rows, latest 2026-12-07; no recent login attempt audit test.
- SMTP/Auth provider settings and Supabase secrets cannot be inspected or changed using the currently available connected actions. Do not claim mail delivery works.
- The database owner role is currently named `admin`, not `owner`; no role migration was applied.
- TOTP setup and actual login audit event delivery have not been tested.

## Phase 2 — Database and security
### Verified
- 35 public tables were inspected after the new rate-limit tables were added; all 35 have RLS enabled (none missing RLS).
- None currently has FORCE ROW LEVEL SECURITY enabled.
- Security/Performance/Health advisor checks completed. Findings include leaked-password protection disabled, email OTP expiry longer than recommended, 11 authenticated-executable SECURITY DEFINER functions, 6 RLS init-plan performance findings, and multiple permissive policies on 11 tables.
- Existing migrations are present in Supabase migration history. New migrations applied and saved under `supabase/migrations/`: `20261212190114_optimize_owner_growth_rls_initplans`, `20261212190126_remove_duplicate_owner_growth_delete_policy`, `20261212190230_rate_limit_public_payment_requests`, and `20261212190340_reduce_anon_public_table_privileges`.
- Current Supabase Storage has no configured buckets; file-upload features are not ready.
### Not completed
- No two-tenant adversarial isolation test was run.
- No role-escalation write test was executed; only RLS/grant/policy inspection was performed.
- No secret/service-role scan of the full Git history was completed; no credential rotation was performed.
- No Auth settings, SMTP, leaked-password protection, or OTP expiry settings were changed.
- The unused legacy AI endpoint `business-ai-assistant` was retired (HTTP 410; version 17) so all new AI traffic uses `ai-gateway`. Direct authenticated execution was revoked from `check_ai_rate_limit` and `reserve_ai_request` (internal SECURITY DEFINER callers retain access). Security Advisor warnings fell from 13 to 11. The remaining 11 SECURITY DEFINER RPCs are intentional app endpoints with user/org/admin/session checks, but still require API-level adversarial tests.
- Anonymous table privileges were reduced: anon now has only SELECT on `plans`/`addons` and INSERT on `public_subscription_requests`; direct access to customer/profile/financial/AI tables was revoked. Privilege checks confirmed this.\n- Added a database trigger rate limiter to the separate landing-page subscription-request form: 3 requests per 10 minutes per hashed contact. A rollback test inserted three rows and confirmed the fourth is rejected; no test rows persisted.\n- Owner-growth RLS policies were rewritten to wrap auth helpers in SELECT; the RLS init-plan advisor findings cleared. A duplicate DELETE policy was removed; remaining performance warnings are 11 multiple-permissive-policy findings on other tables.\n- A service-role-only rate limiter was added for manual payment requests (5 requests per 10 minutes per hashed IP/email key). A rollback SQL test returned `[true,true,true,true,true,false]`; RLS is enabled and anon/authenticated cannot execute the function. Edge Function version 13 now calls it and fails closed on limiter errors. HTTP-level invocation is not available in the current toolset, so the endpoint itself remains untested.\n- A private `organization-documents` Storage bucket was created with a 10 MB limit and PDF/DOCX/XLSX/CSV/TXT allowlist. Four Storage policies restrict read/write/update/delete to authenticated members of the organization encoded in the first folder. Bucket and policy metadata verified; no actual upload/download test or file-analysis UI is complete.\n- Audit log immutability, backup restore drill, CSP/HTTP security headers, and comprehensive Edge Function input/XSS audit remain outstanding.

## Phase 3 — Customers and subscriptions
- Plans and subscription tables exist; current plans include Free Trial, Starter $400, Professional $500, Business $600, Enterprise $700, and Ultimate $1,300 (USD).
- Customers, subscriptions, organizations, payment requests, payments and wallet transaction tables were empty at the last measured baseline.
- Plan entitlements are now server-enforced across 12 distinct active systems: Starter includes 4 systems/100 requests/100k tokens; Professional 6/300/300k; Business 8/700/700k; Enterprise 12/1,500/1.5M. Free Trial remains 3 systems/40/40k. Ultimate ($1,300) was deactivated. A rollback SQL fixture test passed: Starter allows assistant and rejects inquiry_management; Professional allows inquiry_management and rejects hotel_guest; Business allows hotel_guest and rejects document_analysis; Enterprise allows document_analysis. All fixture data was rolled back.\n- Public landing-page pricing was updated to the four requested paid tiers and the $1,300 option removed from the visible form. That latest page commit still needs deployment confirmation.
- Expiry reminder cron exists hourly; queue and email/SMS delivery have not been proven end-to-end.

## Phase 4 — Owner console
- Owner console and management UI exist.
- No live UI-to-database test was completed for customer CRUD, subscriptions, plan changes, staff roles, reporting, CSV export, coupons, support, impersonation, or system health.
- Dashboard figures must remain sourced from database data; empty data should display an empty state, not fabricated metrics.

## Phase 5 — AI
- 8 AI systems are active in the database.
- Edge Functions include `ai-gateway`, `business-ai-assistant`, and `ai-provider-status`.
- The presence/value/validity of `AI_API_KEY` could not be checked with available secret-management actions. No real model response or latency test was executed.
- `ai-gateway` is now version 25 with streaming, a 64 KB body limit, prompt-injection safeguards, encrypted company knowledge retrieval, and server-side plan/quota checks. There are now 12 active registered system keys; the legacy voice_meetings key was deactivated. Unregistered aliases are rejected to prevent plan-entitlement bypass. Plan entitlement fixtures passed in rollback-only SQL tests. The 3 historical AI requests in `ai_usage` all failed with `provider_network_error`, zero tokens, and no stored messages; there are no successful model responses. Document/file analysis and external actions remain unimplemented/unverified.

## Phase 6 — Payments
- Manual Orange Money / bank transfer request flow exists. The public request Edge Function is now version 13 with body-size checks, field validation, hashed-key rate limiting, fail-closed behavior, and no-store/nosniff response headers. It still requires a valid `SUPABASE_SERVICE_ROLE_KEY` secret; that secret could not be inspected.
- No licensed payment provider, recurring checkout, signed webhook, live/test card checkout, invoice generation, or balanced immutable ledger was verified.
- Manual transfer requests must remain pending owner verification and must not activate a subscription automatically.

## Phase 7 — Design and launch
- Arabic-first landing page, English page, sitemap, robots.txt, favicon, metadata and legal/SEO groundwork exist.
- No Lighthouse measurements, cross-device browser testing, legal review, custom domain, or commercial launch verification was completed.

## Decisions
- Keep canonical brand spelling as **AHMAD GLOBAL AI** (the repository slug remains `ahmed-global-ai`).
- Do not enable paid services, create paid branches, rotate secrets, alter production RLS/function grants, create fake customers/payments, or initiate financial transactions without the required credentials and safe validation.
- Prefer Stripe only if the account is eligible in the user's country and KYC is complete; otherwise evaluate a licensed regional provider. No provider has been connected.
- Do not advertise any AI channel or payment method as connected until its live test succeeds.

## Next actions
1. Confirm the latest Pages workflow after the 12-system selector, Arabic/English service catalogue, sitemap, and customer document-upload UI changes; verify the deployed Pages response from a network-enabled browser/runtime.
2. Complete a source-level authorization call graph for the 11 SECURITY DEFINER functions before changing grants.
3. Run a live API test of both public request forms; their database/edge rate-limit logic has passed isolated SQL tests.
4. Complete owner auth and tenant-isolation tests with controlled test identities; plan-entitlement function tests are already passed in rollback-only SQL fixtures.
5. Inventory and remediate secrets, Edge Function validation, storage, audit log, backups and scheduled jobs.
6. Complete customer onboarding, plan entitlements, AI provider, payments and the full end-to-end test only after external provider credentials and KYC are available.

## External owner actions eventually required
- Supply provider credentials through their secure dashboards/secret manager (never in chat): AI API key, transactional email SMTP/API key, phone verification provider credentials, payment provider keys and webhook secret.
- Complete payment-provider KYC and add the payout bank account / supported payout method.
- Review legal terms with qualified counsel and configure a custom domain/DNS if desired.
