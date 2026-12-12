# AHMAD GLOBAL AI — Project Status

Updated: 2026-12-12 (UTC)

## Current deployment baseline (Phase 0)
- Repository: `aalazzam312-dot/ahmed-global-ai`
- Default branch: `main`; GitHub repository is public.
- Latest owner-login privacy changes: commits `018e58391e01c4999f1391383d0b4a14a0dd6baa` and `3b66ccb1a605ddc087a30e219a3d1f0b24e873f6`.
- GitHub Actions deployment run #335 (`49012436414`) completed with conclusion `success`; JavaScript syntax checks and Pages deploy step passed.
- The deployment workflow source path could not be retrieved by the available GitHub file API during this run. Repository README states Pages deploys from `main` and the repository root.
- Direct HTTP verification of the live Pages URL was attempted from the execution environment but DNS resolution failed. Therefore the live-served bytes are **not independently verified**.
- Cache busting is not yet complete across all JS/CSS references. Do not claim browser cache behavior was verified.
- README.md already exists and documents the current Pages/Supabase architecture and external setup prerequisites.

## Phase 1 — Owner authentication
### Completed / verified from source or database
- Owner profile exists with role `admin`; its Auth email is confirmed and a password credential exists.
- Owner email was removed from hard-coded public frontend constants and prefilled login input in commits above.
- Login screen email OTP and password recovery controls were exposed in earlier commit `520fa67ae0f472f6f128fc2f520623b00401f6`.
- Password recovery redirect points to the owner console (commit `fc06a98a7ac23cc086caf727ae7079c07309841d`).
### Not tested / blocked
- No live browser test of password login, OTP, recovery, lockout, session renewal/expiry, owner route guarding, or non-owner denial.
- SMTP/Auth provider settings and Supabase secrets cannot be inspected or changed using the currently available connected actions. Do not claim mail delivery works.
- The database owner role is currently named `admin`, not `owner`; no role migration was applied.
- TOTP setup and actual login audit event delivery have not been tested.

## Phase 2 — Database and security
### Verified
- 33 public tables were inspected; all 33 have RLS enabled (none missing RLS).
- None currently has FORCE ROW LEVEL SECURITY enabled.
- Security/Performance/Health advisor checks completed. Findings include leaked-password protection disabled, email OTP expiry longer than recommended, 11 authenticated-executable SECURITY DEFINER functions, 6 RLS init-plan performance findings, and multiple permissive policies on 11 tables.
- Existing migrations are present in Supabase migration history, through `20261207224906_create_public_subscription_requests`.
- Current Supabase Storage has no configured buckets; file-upload features are not ready.
### Not completed
- No two-tenant adversarial isolation test was run.
- No role-escalation write test was executed; only RLS/grant/policy inspection was performed.
- No secret/service-role scan of the full Git history was completed; no credential rotation was performed.
- No Auth settings, SMTP, leaked-password protection, or OTP expiry settings were changed.
- SECURITY DEFINER function grants have not been changed because some are used by app/Edge Function flows and require call-graph validation first.
- Audit log immutability, backup restore drill, CSP/HTTP security headers, and comprehensive Edge Function input/XSS audit remain outstanding.

## Phase 3 — Customers and subscriptions
- Plans and subscription tables exist; current plans include Free Trial, Starter $400, Professional $500, Business $600, Enterprise $700, and Ultimate $1,300 (USD).
- Customers, subscriptions, organizations, payment requests, payments and wallet transaction tables were empty at the last measured baseline.
- No complete customer registration, subscription lifecycle, plan entitlements, billing notifications, or cancellation/upgrade journey has been tested end-to-end.
- Expiry reminder cron exists hourly; queue and email/SMS delivery have not been proven end-to-end.

## Phase 4 — Owner console
- Owner console and management UI exist.
- No live UI-to-database test was completed for customer CRUD, subscriptions, plan changes, staff roles, reporting, CSV export, coupons, support, impersonation, or system health.
- Dashboard figures must remain sourced from database data; empty data should display an empty state, not fabricated metrics.

## Phase 5 — AI
- 8 AI systems are active in the database.
- Edge Functions include `ai-gateway`, `business-ai-assistant`, and `ai-provider-status`.
- The presence/value/validity of `AI_API_KEY` could not be checked with available secret-management actions. No real model response or latency test was executed.
- The 12 requested product workflows, streaming, document analysis, usage metering, plan entitlements, prompt-injection controls, and cost calculations remain unverified.

## Phase 6 — Payments
- Manual Orange Money / bank transfer request flow exists.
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
1. Verify the deployed Pages response from a network-enabled browser/runtime and add versioned JS/CSS references.
2. Complete a source-level authorization call graph for the 11 SECURITY DEFINER functions before changing grants.
3. Implement safe rate limiting/CAPTCHA for public subscription requests after validating the current public form flow.
4. Complete owner auth and tenant-isolation tests with controlled test identities.
5. Inventory and remediate secrets, Edge Function validation, storage, audit log, backups and scheduled jobs.
6. Complete customer onboarding, plan entitlements, AI provider, payments and the full end-to-end test only after external provider credentials and KYC are available.

## External owner actions eventually required
- Supply provider credentials through their secure dashboards/secret manager (never in chat): AI API key, transactional email SMTP/API key, phone verification provider credentials, payment provider keys and webhook secret.
- Complete payment-provider KYC and add the payout bank account / supported payout method.
- Review legal terms with qualified counsel and configure a custom domain/DNS if desired.
