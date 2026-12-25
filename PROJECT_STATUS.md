# Latest verified checkpoint — 2026-12-23 (deployment, database, and integration audit)

- GitHub Pages deployment for main commit `a5fe87226827d239b6711ebf6cae484011b89323` completed successfully (workflow run `51362367704`; all deploy steps passed, including JavaScript syntax validation, artifact upload, and Pages deployment).
- Secret-scanning workflow for the same commit completed successfully (run `51362367729`).
- The eight-digit email OTP frontend correction is present on main: customer workspace verification and owner email OTP/recovery validate eight digits. This is a code/deployment verification only; no real email was sent or verified.
- Supabase project remains `ACTIVE_HEALTHY` on PostgreSQL 17.12. Latest database check confirms active commercial plans: 48-hour free trial USD 0; Ordinary USD 500/month; Comprehensive Premium USD 700/month. Legacy Professional/Business/Ultimate plans remain inactive.
- Latest production counts: profiles 3; customers 0; organizations 0; members 0; subscriptions 0; payments 0; payment_requests 0; customer_requests 0; ai_messages 0. No fake customers, subscriptions, or payments were created.
- Current Engine Fleet registry has 14 components: 3 are marked foundation with unknown health; most remaining engines are planned; voice is blocked/unavailable; actual replica count is zero for nearly all components. Registry states are not evidence that those sector engines are operational.
- Edge Functions are listed ACTIVE. Source inspection confirms `ai-provider-router` returns `AI_PROVIDER_NOT_CONFIGURED` (503) when no complete provider key/base/model is configured. Provider credentials are not readable through the available management tools, and no successful live provider-backed AI response has been demonstrated.
- `public-ai-assistant` delegates to the provider router and returns 503 when providers are unavailable. Do not claim customer/public AI is operational until a real provider-backed test passes.
- SMTP settings are not independently verifiable through the available tools. The dashboard showed Gmail SMTP host/port and a masked saved password, but the saved value's type and successful delivery are unknown. Do not overwrite it or claim email OTP delivery until an authorized test inbox receives and verifies a message. Gmail SMTP may have deliverability limitations for transactional traffic.
- Supabase security issue scan currently reports leaked-password protection disabled. The project is on the Free plan; this feature requires Pro or higher according to Supabase. Do not weaken password or session controls to hide the warning.
- No automatic card checkout, recurring billing, payout, SMS/WhatsApp delivery, or end-to-end customer journey has been tested. Commercial launch remains NOT CERTIFIED.
- No secrets, passwords, OTPs, or payment credentials were read, copied, or changed during this audit.

---

# Latest verified checkpoint — 2026-12-21 (after corporate foundation and OTP fix merges)

- **Current approved paid prices (authoritative):** Ordinary USD 500/month; Comprehensive Premium USD 700/month; Free Trial 48h USD 0. The older 2026-12-20 entries below that mention Ordinary USD 400 are historical and superseded. Do not use them for current pricing, checkout, forecasts, or customer communications.
- The corporate foundation pull request #15 was merged into `main` as commit `1e8316d812e314e5bf14f07d37427990225f4acd`. It adds `BRAND_IDENTITY.md`, `COMPANY_FOUNDATION.md`, and `company/index.html`. GitHub Pages deployment for this commit was still running at the time of this checkpoint; do not claim the company page is live until the Pages workflow succeeds and the URL is checked.
- The customer phone OTP resend cooldown fix, PR #13, was merged into `main` as commit `ad7c044389655084e3d4fc4236defbbed5337173`. The resend button now remains disabled during the cooldown after a successful request and is re-enabled immediately on failure. This is a source-code fix; it does not prove SMS/WhatsApp delivery or OTP verification.
- GitHub Actions runs for commit `ad7c044389655084e3d4fc4236defbbed5337173`: frontend validation was queued and GitHub Pages deployment was pending at the time of this checkpoint. Confirm final workflow conclusions before calling this commit deployed.
- Customer signup flow remains unverified end-to-end in a real browser with an authorized test email and phone. Do not claim email OTP delivery, phone OTP delivery, customer login/logout, workspace creation, trial activation, or tenant isolation have passed live testing until evidence exists.
- Twilio Verify was previously reported as not configured. Do not imply SMS/WhatsApp is operational until provider configuration is verified and a real test is completed.
- AI provider router and server-side secret handling exist, but a valid provider key and successful authenticated customer AI response remain unverified.
- No payment provider checkout, recurring charge, payout, or refund has been end-to-end tested. The owner is handling the payment activation phase; do not create charges or payment records.
- The corporate website and brand guide do not constitute proof of legal incorporation, trade-name registration, tax registration, certification, or licensing. Exact office postal/legal address and public contact details still require verification.
- Production customer/subscription/payment counts must not be inflated with test rows. Never create fake customer accounts or paid transactions in production.

---

# Commercial pricing decision and execution — 2026-12-21

- Owner approved the global B2B subscription model and changed the Ordinary package from $400/month to **$500/month**. Comprehensive Premium remains **$700/month**. The separate 48-hour Premium trial remains free and unchanged.
- Applied Supabase migration `set_ordinary_package_price_500_usd`: updated the active Ordinary plan row to USD 500 and changed the public subscription-request constraint to accept only `$500` or `$700`. Historical rows are preserved because the constraint is NOT VALID for pre-existing records.
- Verified the active `public.plans` rows directly: Free Trial 48h $0, Ordinary $500, Comprehensive Premium $700. No historical inactive plan was reactivated.
- Deployed `public-ai-assistant` version 9 with updated pricing facts ($500/$700); the function remains JWT-disabled as previously configured and retains its own IP-based rate limiting and lockdown check.
- Updated Arabic and English public pricing pages, sector package catalogue, hotel package specification, README, and public assistant page/source to show $500/$700. GitHub changes are on branch `commercial-pricing-500-700`; they are not live on GitHub Pages until merged and the Pages workflow succeeds.
- Added matching source migration `supabase/migrations/20261221100000_set_ordinary_package_price_500_usd.sql`.
- Still required before claiming launch readiness: review and merge the pricing PR, confirm the Pages workflow, verify the live customer checkout displays $500/$700, update/test any remaining pricing caches or sector-specific content, complete authenticated customer signup/AI/payment tests, and finish real payment provider/KYC/payout setup.
- Commercial growth work is authorized: identify qualified business prospects and prepare outreach. Do not claim prospects are customers, send bulk/spam messages, or promise results; contact companies only through appropriate public business channels and with truthful claims.

# Owner decision and execution checkpoint — 2026-12-20 (48-hour Premium trial)\n\n- Owner decision: the free trial must showcase the **Comprehensive Premium** experience for the full 48 hours, not a reduced Starter-like trial.\n- Updated the active `Free Trial 48h` plan in Supabase to match the active Comprehensive Premium plan's configured entitlements: 31 included systems, 1,500 AI requests, 1,500,000 tokens, USD currency, zero price, and 2-day duration. The paid plans remain unchanged at Ordinary $400/month and Comprehensive Premium $700/month.\n- Existing `create_customer_workspace_with_trial` RPC starts the 48-hour clock when a verified customer completes workspace creation; it rejects a repeat trial for the same owner user and does not automatically charge or convert the trial to paid. This function was inspected, not changed.\n- Updated Arabic homepage to advertise the 48-hour Premium trial and link directly to customer signup; updated customer signup introduction to explain verification and trial start; updated English page with matching terms.\n- Trial messaging states external integrations (WhatsApp, telephony, payment providers) require separate setup/testing; do not imply these are automatically active.\n- Important: the trial plan entitlements and public messaging are updated, but the full end-to-end signup, OTP delivery, trial creation, all 31 system permissions, AI usage, expiry enforcement, and post-expiry data retention have not yet been browser-tested. Do not claim these runtime behaviors are fully verified.\n\n# Current commercial and QA checkpoint — 2026-12-20

- Owner clarification: the three rows in `public.public_subscription_requests` are the platform owner's own test submissions, not customer leads or customer accounts. Do not count them as customers, sales, or revenue. The latest observed rows used the legacy labels `$600` (two rows) and `$1300` (one row); they were preserved as historical test records and were not deleted.
- Commercial source of truth: exactly two paid packages for every sector — Ordinary `$400/month` and Comprehensive Premium `$700/month`. The only active paid plans in `public.plans` are these two. Their current configured entitlements are 7 systems / 100 requests / 100,000 tokens for Ordinary, and 31 systems / 1,500 requests / 1,500,000 tokens for Comprehensive Premium. The separate 48-hour free trial is not a paid package.
- Legacy paid plan rows `$500`, `$600`, and `$1,300` remain inactive for historical referential integrity; they are not selectable for new checkout. The checkout query filters active plans with price greater than zero.
- Public homepage and English homepage display only the two approved packages. `ai.html` assistant facts and the deployed `public-ai-assistant` v7 use the same two-package model.
- Updated `public_subscription_requests_requested_plan_check` so new requests accept only `$400` or `$700`. It is intentionally `NOT VALID` so the owner's existing historical test rows remain intact while new inserts/updates are restricted. The applied SQL is recorded in `supabase/migrations/20261220113000_restrict_public_subscription_requests_to_two_packages.sql`.
- GitHub Pages deploy workflow #728 completed successfully for commit `6c7c5e5609085177de42ded4b96d9860126e1664`. This proves the deployment job completed; it does not by itself prove every browser route's rendered content or end-to-end account/payment behavior.
- Signup flow source review: customer signup requests email OTP, then sets a password, then requires phone OTP before loading/creating the customer workspace. Actual delivery and completion cannot be certified without an authorized test inbox/phone and a real browser session.
- Payment request submission is an Edge Function (`submit-payment-request` v23); approval is an admin-only, verified-session database RPC (`approve_payment_request`) that creates/updates the customer, activates a subscription, records a paid payment row, and marks the request approved. No end-to-end approval has been executed in a verified owner session.
- Current production counts at the latest check: customers 0, subscriptions 0, payment_requests 0, payments 0, public_subscription_requests 3. The 3 public requests are owner-created tests, as clarified above.
- Do not create fake customer identities, fake paid payment records, or fake successful subscriptions in production. No real payment or payout has occurred. Do not report signup, login, email/SMS OTP delivery, approval, or authenticated customer AI as passed until a real isolated test session completes them.
- Remaining blockers: test email delivery/verification, test SMS/WhatsApp phone verification, customer login, owner-authenticated approval, subscription entitlement checks, authenticated AI provider response, and access isolation. Provider billing/SMTP/Twilio settings and authenticated owner access are not available to these tools for a complete browser journey.
- Maintenance rule: when the owner approves a new package, workflow, or product decision, update the public pages, checkout, AI prompts, database constraints/entitlements, English copy, README, launch documents, and this status checkpoint together. Do not reintroduce superseded tiers.

# Latest confirmed execution — Unified Central Engine Fleet (2026-12-19)

- The requirement is implemented as one unified, cooperating AI intelligence fabric intended to support every sector and tenant together; the twelve manifest entries are shared capabilities, not separate customer-facing assistants.
- Supabase extensions enabled: `pgmq` 1.5.1, `pg_net` 0.20.4, `pg_cron` 1.6.4; Vault 0.3.2 is used for the internal worker token and scheduled endpoint credentials.
- Four durable queues exist: `fleet_interactive`, `fleet_operations`, `fleet_background`, and `fleet_dead_letter`. Queue operations are exposed only to `service_role`; no browser role receives direct queue access.
- `engine-fleet-worker` v1 is ACTIVE. It validates an internal token by hash, consumes up to one message from each of three working queues per invocation, calls `ai-provider-router` for `ai_completion` jobs, retries via a 120-second visibility timeout, and dead-letters a message after three failed reads.
- `pg_cron` job `engine-fleet-worker-15s` is active every 15 seconds and calls the worker through `pg_net`; the HTTP timeout is 60 seconds. Twenty-one successful cron runs and zero failed cron runs were observed at the latest check; the schedule remains active every 15 seconds with a 60-second HTTP timeout.
- Queue end-to-end tests passed: one diagnostic message was consumed and archived; a parallel test placed one diagnostic message in each of the three working queues and all three were consumed and archived in one worker invocation (HTTP 200). An invalid worker token was rejected with HTTP 401.
- Twenty-three worker health snapshots were measured over approximately 5 minutes. Worker invocation duration averaged 137.4 ms and p95 was 242.7 ms in this low-load diagnostic period. These figures are not customer AI latency, throughput, or load-test results.
- `engine-fleet-control` v2 is ACTIVE with JWT verification. It checks the signed-in caller through the existing `is_admin()` rule, exposes queue metrics, and supports versioned, audited owner configuration updates and a queue self-test.
- Added the **المحركات المركزية** navigation item and owner dashboard panel. It is wired in source to the control API and displays measured queue depths, latest worker health, desired worker settings, and the queue test. The owner-only API and dashboard still need a positive test from the actual authenticated owner browser session; no owner password or token was requested or used.
- GitHub Pages deployment for commit `78e6aa2e69b8d97a67408a2aaa841b97e74381d2` completed successfully: workflow run **684**. Frontend validation workflow **71** also completed successfully, including `node --check app.js` and `node --check workspace.js`.
- Owner panel URL: `https://aalazzam312-dot.github.io/ahmed-global-ai/owner-console-9f2c7a81d4e6b3a0.html`. Sign in with the existing owner account, then choose **المحركات المركزية** from the sidebar.
- Capacity boundary: this is one scheduled serverless consumer invocation every 15 seconds, at most three queue messages per invocation. It is not a set of independent autoscaling replicas. No high-concurrency, 10x, chaos, multi-region, or 24/7 availability test has been run.
- Existing customer `ai-gateway` interactive requests still follow their direct provider-router path. The queue worker can process `ai_completion` jobs, but the customer gateway/front-end has not yet been changed to asynchronous enqueue-and-poll. Do not claim all live customer AI traffic uses the queues.
- No Railway worker fleet, Redis cluster, paid infrastructure, or new third-party AI usage was provisioned. No cost ceiling was supplied, so paid infrastructure was not created.
- No 99.95% availability, never-stop guarantee, 10x capacity, sub-2-second first token, or production-scale readiness is certified.

# Latest owner decision — 2026-12-19
- The owner cancelled the entire 40-video customer guide deliverable. It is removed from the active launch scope and is no longer a commercial launch blocker.
- The 40-video player, list, and navigation controls were removed from `workspace.html`; no video files were uploaded and the empty Storage bucket was left untouched.
- Historical checkpoints below may mention the former video task. Those entries are historical only and do not represent current requirements.
- Work proceeds one task at a time. Complete tasks available through connected GitHub/Supabase capabilities first; defer owner-only dashboard access, external credentials, account verification, legal approval, and real payment/provider accounts until last.

# AHMAD GLOBAL AI — Historical project checkpoint (superseded by the latest execution summary above)

Checkpoint date: 2026-12-19

## Earlier execution checkpoint
- GitHub Actions Pages workflow #642 (`50484948174`) completed successfully. All steps passed: checkout, JavaScript syntax checks (`node --check app.js`, `node --check workspace.js`), Pages configuration, artifact upload, artifact indexing, and Deploy.
- Supabase project `ldqyfoydrlktvzgcxiqn` reports `ACTIVE_HEALTHY` in `eu-central-1`.
- Supabase lists 13 Edge Functions as `ACTIVE`. `ai-gateway` is version 31; `test-ai-providers` is version 4 with JWT verification enabled.
- The provider-neutral owner test changes are deployed. This does not prove a successful live provider response; `AI_API_KEY` presence/validity remains unverified.
- Added database index `public.customer_requests_user_id_idx` to cover the `customer_requests.user_id` foreign key. Applied successfully as Supabase migration `add_customer_requests_user_id_index`; matching source file is `supabase/migrations/20261219010000_add_customer_requests_user_id_index.sql` in GitHub.
- Fresh performance issue scan now identifies the two overlapping permissive `bookings` policies as warnings and unused indexes as informational. The `customer_requests.user_id` index is present; its unused-index notice is expected until real workload uses it. No indexes were deleted.
- Fresh security issue scan still reports 17 authenticated-executable SECURITY DEFINER RPC warnings and two Auth warnings: leaked-password protection disabled and email OTP expiry longer than recommended. The RPCs were not blindly revoked because they are application endpoints; targeted adversarial tests remain required. No Auth settings or grants were weakened.
- Reviewed 17 flagged function definitions and grants in the current database. They deny `anon` execution and use an empty `search_path`; the reviewed function bodies contain user/session/admin/ownership/organization checks appropriate to their role. This source review is not a substitute for live adversarial API testing.
- The two overlapping `bookings` policies were not consolidated because doing so safely requires a policy-equivalence test against the organization-member and owner access paths. No access policy was weakened.
- `GO_TO_MARKET_10_CUSTOMERS.md` contains the ten-customer revenue target, truthful demo rules, and a 30-day sales workflow. It is a plan, not evidence of leads contacted or sales achieved.

## Still blocked on owner/provider action or live session
1. Add and validate `AI_API_KEY` (and optional `AI_API_BASE_URL` / `AI_MODEL`) in Supabase Edge Function secrets; then run the owner-only provider test and a real customer AI request.
2. Configure verified SMTP sender and test email OTP/recovery delivery.
3. Configure Twilio Verify secrets and test SMS/WhatsApp with an authorized phone.
4. Enable leaked-password protection and reduce email OTP expiry in Supabase Auth settings.
5. Complete a live owner/customer browser journey, including owner denial for non-owner accounts, phone verification, document upload, tenant isolation, subscription lifecycle, and inbox delivery.
6. Select a supported licensed payment provider, complete KYC, test checkout/webhooks, and configure payout/bank details. Do not represent manual bank/Orange Money requests as card payments.
7. Obtain legal review and approve the Arabic/English Terms, Privacy, and Refunds pages for the actual legal entity and markets.
8. Provide domain/DNS access if a custom domain is required; complete Search Console/Bing account-only submissions if requested.
9. Build/sign/test native Android/iOS packages only if store distribution remains in launch scope.

## Commercial status
- No genuine customer or paid subscription is proven by the latest known database snapshot; three public subscription requests were owner tests, not customers.
- No successful live AI response, SMTP delivery, SMS/WhatsApp delivery, real payment, payout, or external booking/CRM action is proven.
- The video-guide task is cancelled and must not be reintroduced.
- The platform is deployed, but commercial launch is **not yet certified**. Do not count interest requests as customers, simulations as payments, or expected revenue as collected revenue.

## Safety and change policy
- No secrets are stored in frontend files or this status document.
- No customer data was fabricated or deleted.
- No broad RLS policy, RPC grant, Auth control, or payment setting was weakened to silence an advisor warning.
- SUPERSEDED by the 2026-12-20 owner decision above: the only paid packages are Ordinary $400 and Comprehensive Premium $700. Historical tier notes below are not current commercial policy.

## Historical project notes
Earlier detailed checkpoints remain below for traceability. They may contain superseded counts, function versions, deployment runs, or older task states. The latest confirmed execution section above takes precedence where they conflict.

---

# Latest owner decision — 2026-12-19
- The owner cancelled the entire 40-video customer guide deliverable. It is removed from the active launch scope and is no longer a commercial launch blocker.
- The 40-video player, list, and navigation controls were removed from `workspace.html` in commit `f3eb99a`. No video files were uploaded; the empty Storage bucket was left untouched.
- Historical checkpoints below may mention the former video task. Those entries are retained as historical records and do not represent current work requirements.
- Work should proceed one task at a time. Complete tasks that can be done with connected GitHub/Supabase capabilities first; defer tasks that require owner-only dashboard access, external credentials, account verification, legal approval, or real payment/provider accounts until last.
- Current immediate focus: validate the latest Pages workflow/deployment after the workspace change, then continue with AI provider configuration/code validation and the remaining testable product work.

# AHMAD GLOBAL AI — Project Status

Updated: 2026-12-15 (UTC)

## Phase 0 — Deployment and repository

- Repository: `aalazzam312-dot/ahmed-global-ai`; default branch: `main`; repository visibility: public.
- GitHub Pages deploys through GitHub Actions from the repository root artifact.
- Latest Pages workflow: run #460 (`49019738599`), triggered by commit `7a0db9350955b7481970d9a8bef1c62234d9fcb3`; status `completed / success`.
- Run #460 passed both JavaScript syntax checks (`node --check app.js`, `node --check workspace.js`), configured Pages, uploaded the site artifact, completed artifact indexing, and completed the Deploy step.
- The latest successful workflow includes the 12-system public catalogue, Arabic/English legal pages, customer password setup, verified-session RPC integration, private document upload UI, 48-hour trial onboarding, customer usage summary, upgrade-request link and owner-console renewal handler.
- Direct HTTP retrieval of the Pages URL and owner-console page was attempted after successful deployment but failed DNS resolution (`Temporary failure in name resolution`) from the current execution environment. No live browser/HTTP response-body verification is available; classify the workflow as successfully deployed, but live content fetch as unverified.
- Versioned script URLs are used for owner and customer pages. README.md exists and describes the Pages/Supabase deployment path.

## Phase 1 — Owner and customer authentication

### Implemented in code / observed in backend
- Owner Auth account exists, email is confirmed, and a password credential exists.
- Supabase logs contain a password-authenticated owner session, a token refresh and an accepted recovery request. This is not a complete browser test.
- Owner email was removed from hard-coded frontend constants and prefilled login inputs.
- Owner email OTP and password recovery controls are exposed. Recovery redirects to the owner console.
- Owner password creation/change now requires at least 12 characters, uppercase and lowercase letters, a number and a symbol; the recovery UI has strength feedback and show/hide controls.
- Customer registration code now follows email OTP → strong password creation → phone verification. Existing customers can use email OTP or email/password followed by phone verification. The workspace previously attempted to SELECT the service-only `verified_sessions` table directly; this was corrected with `has_my_verified_session()` RPC. A rollback SQL test confirmed it returns true for the matching current session and false for a different session; the workspace now calls the RPC.

### Not verified / blocked
- There are currently zero active owner rows in `verified_sessions`, and no owner phone verification event is recorded. The required second-factor path is not proven active.
- SMTP/Auth mail configuration and secrets cannot be inspected or changed with the available connected actions. Email delivery, OTP delivery and password recovery were not tested end-to-end.
- Twilio Verify secrets cannot be inspected or changed here. SMS/WhatsApp delivery and phone verification were not tested.
- The customer password flow and the new verified-session RPC are code-complete but not browser-tested. Phone OTP Edge Functions (send/check versions 15) now log phone-code checks and implement a 10-failure/30-minute lockout; this is code-reviewed but not tested against Twilio.
- A custom lockout after exactly five incorrect password attempts is not implemented or tested. Supabase's built-in limits remain unverified.
- TOTP enrollment, session expiry, owner route guarding, non-owner denial, and login audit events have not been tested.
- The database role remains named `admin`; it is the existing owner role used by the code.

## Phase 2 — Database and security

### Verified / implemented
- 35 public tables were inspected; all 35 have RLS enabled. None currently has FORCE ROW LEVEL SECURITY.
- Storage has one private `organization-documents` bucket, 10 MB object limit, and an allowlist for PDF, DOCX, XLSX, CSV and TXT. Four Storage policies scope file access to authenticated members of the organization named in the first path segment.
- Anonymous table privileges were reduced to public plan/add-on reads and public subscription-request inserts. Direct anonymous access to customer, profile, financial and AI data was revoked.
- The authenticated role had `TRUNCATE`, `REFERENCES` and `TRIGGER` privileges revoked across public tables. SQL privilege checks confirmed it cannot TRUNCATE plans or customers.
- Admin `FOR ALL` policies were split into explicit INSERT/UPDATE/DELETE policies and read policies consolidated. Performance Advisor now reports zero warnings.
- Security Advisor currently reports 17 authenticated-executable SECURITY DEFINER RPC warnings plus 2 Auth configuration warnings (leaked-password protection disabled and email OTP expiry above the recommended threshold). The 15 RPCs are intentional app endpoints that need direct authenticated access and contain user/org/admin/session checks; they still require adversarial API testing. Performance Advisor reports zero warnings. Security and Performance Advisors report zero critical-severity findings. These remaining RPCs are intended app endpoints with user/org/admin/session checks, but still require adversarial API testing.
- A public lead-form rate limiter allows at most 3 requests per 10 minutes per hashed contact; a rollback SQL test confirmed the fourth request is rejected.
- A manual payment-request rate limiter allows at most 5 requests per 10 minutes per hashed IP/email key; a rollback SQL test passed. Edge Function version 14 fails closed on limiter errors. HTTP invocation was not available for testing.
- `ai-gateway` and `submit-payment-request` responses include no-store, nosniff, no-referrer and frame-denial headers. Static pages include a Referrer-Policy meta tag; robots.txt excludes owner/workspace routes.
- The Vault key `ahmed_global_ai_messages_key` exists. Encrypted knowledge-base save/read RPCs were tested in a rollback-only SQL transaction; plaintext round-tripped correctly and no test rows persisted.
- Current-code GitHub searches found no literal patterns matching common Anthropic, Stripe-live, webhook-signing or Google API key formats. `SUPABASE_SERVICE_ROLE_KEY` appears only as an environment-variable name in server-side Edge Function code. Full Git history secret scanning and any required key rotation were not completed.

### Remaining security work
- A rollback-only RLS isolation test was completed with two existing non-admin test identities under `SET LOCAL ROLE authenticated` and JWT claims. User A could not read Organization B, its members, subscriptions or knowledge-base rows; update/delete attempts affected zero rows and knowledge-base insert was rejected. All fixtures were rolled back. This is a PostgreSQL RLS simulation, not yet a live Supabase REST/browser test. A second rollback-only test called the SECURITY DEFINER RPCs `read_my_knowledge_base_encrypted`, `save_my_knowledge_base_encrypted`, `get_my_org_ai_usage`, and `reserve_org_ai_request` as User A against Organization B; each rejected the cross-organization request.
- A rollback-only role-escalation test attempted to update the caller's own profile role to `admin`; it was denied. `has_column_privilege` and `has_table_privilege` both returned false for authenticated users on profile updates. This is not yet an adversarial test against a separate live API client.
- The Supabase ledger reports 68 applied migrations, but the repository still does not mirror every historical SQL source. `supabase/migrations/README.md` records the ledger and source gap. No immutable audit-log implementation or full data backup/restore drill was verified.
- Not every Edge Function has undergone a complete input-validation/XSS review.
- Leaked-password protection and recommended email OTP expiry settings remain unconfigured/unverified.
- GitHub Pages does not provide arbitrary response headers or a configurable CSP through the current deployment setup. The static pages therefore do not yet have a verified CSP or HTTP-level HSTS/X-Frame-Options policy.

## Phase 3 — Customers, plans and subscriptions

- Four paid plans are active: Starter $400, Professional $500, Business $600, Enterprise $700 per month (USD). Ultimate $1,300 is inactive. Free Trial 48h remains active.
- Public plan-request validation now accepts only $400/$500/$600/$700. One existing $600 public request was preserved.
- Twelve distinct AI system keys are active. `voice_meetings` is inactive and not included in the current twelve-system catalogue.
- Server-side plan entitlements and quotas:
  - Free Trial: 3 systems, 40 requests, 40,000 tokens.
  - Starter: 4 systems, 100 requests, 100,000 tokens.
  - Professional: 6 systems, 300 requests, 300,000 tokens.
  - Business: 8 systems, 700 requests, 700,000 tokens.
  - Enterprise: 12 systems, 1,500 requests, 1,500,000 tokens.
- A rollback-only SQL fixture test passed the allow/deny boundaries for Starter, Professional, Business and Enterprise. All fixture organizations, subscriptions, usage rows and sessions were rolled back. A second test confirmed the request/token limits returned by the reservation RPC match the plan settings.
- No real customer, organization, subscription, payment, wallet transaction or knowledge-base row was present at the latest count. The approval/signup flow was only simulated inside a rolled-back SQL transaction; it did not receive money. The platform has not completed a real customer registration-to-subscription journey.
- The trial-creation RPC was tested in a rollback-only transaction: it created an active organization, owner membership and 48-hour trial, reserved an allowed AI request, returned the expected request/token usage summary, and rejected a second trial for the same owner. All test rows were rolled back.\n- A bug was found and fixed in the organization AI reservation function: token quota now uses `ai_monthly_token_limit` rather than the legacy `monthly_ai_limit` field. A rollback test confirmed the correct request/token limits for all four paid plans and the trial.\n- Subscription expiry-notice trigger is now idempotent: it removes stale unsent reminders on date changes/cancellation and ignores duplicate insert attempts. A rollback-only renewal test initially exposed the duplicate notification conflict; after the trigger fix, the same renewal/save test passed. The hourly expiry-reminder cron still exists, but daily scheduling, actual notification delivery and email delivery have not been tested.

## Phase 4 — Owner console

- Owner console exists. Its plan editor now exposes token limits, request limits and the system entitlements per plan. Customer save/edit and renew now use secure RPCs that keep `current_period_end` synchronized with `end_date`; the renewal/save RPCs passed rollback-only SQL tests.
- The owner console's plan editor and CRUD operations have not been tested through a live authenticated browser session.\n- The manual-payment approval RPC was exercised in a rollback transaction: it created a customer, active subscription and paid ledger row after simulated owner approval; customer email linking then attached that subscription to a newly created organization. The transaction was rolled back; no real funds were involved. There is no active verified owner session at the last check.
- Customer CRUD, subscription changes, staff roles, reporting, CSV export, coupons, support tickets, notifications, impersonation and system-health UI remain unverified or incomplete.
- Empty dashboard metrics must remain empty states; do not display invented customer, revenue or subscription figures.

## Phase 5 — AI systems and company knowledge

- Twelve active system keys are registered and exposed in the customer workspace selector: business assistant, customer replies, hotel guest assistant, restaurant assistant, booking/order intake, inquiry management, sales/data analysis, document analysis, content/marketing, lead follow-up, business reports and workflow organization.
- AI gateway version 28 enforces exact registered system keys (unregistered aliases are rejected), server-side subscription/plan/quota checks, streaming responses, a 64 KB request-body ceiling, prompt-injection safeguards, encrypted company knowledge retrieval and security response headers.
- The legacy `business-ai-assistant` endpoint version 17 is deployed with a 410 retirement response; the endpoint response itself was not invoked in a live HTTP test. New AI requests should use `ai-gateway`.
- Three historical AI usage attempts were recorded as `provider_network_error`, with zero tokens and no stored messages. No successful real model response or latency measurement exists.
- `AI_API_KEY` presence, validity and provider billing status cannot be checked with the available secret-management actions. The owner-growth page has a provider-test control and `test-ai-providers` is deployed as version 2, but no successful provider test was run.
- Company knowledge is stored encrypted in the database. The customer workspace includes text entry and private document upload for PDF, DOCX, XLSX, CSV and TXT (10 MB max); extracted text is saved encrypted and the original file is stored in the private organization bucket.
- Document extraction code limits PDFs to 30 pages and extracted text to 11,000 characters. Scanned-image OCR and legacy XLS are not supported. CDN library loading, real Storage upload/download/delete and AI answers based on uploaded files have not been browser-tested.
- Actual external actions (send WhatsApp/email, make calls, confirm bookings, update CRM, schedule external tasks) are not connected or proven. The twelve systems currently provide specialized AI modes, not twelve fully integrated autonomous agents.

## Phase 6 — Payments and wallet

- Manual bank-transfer and Orange Money request flow exists. Payment-request Edge Function version 14 has input validation, request-size limits, rate limiting and security response headers.
- Manual requests must remain pending until the owner verifies receipt. A manual request is not an electronic card payment and must not activate a subscription automatically.
- No licensed payment provider, recurring checkout, test-card payment, signed webhook, invoice PDF, immutable double-entry ledger, payout or real-money transfer has been integrated or tested. Manual approval remains an owner-confirmed bank/Orange Money transfer, not electronic card payment.
- The required payment-provider account, KYC, bank account and live credentials are not available through current tools.

## Phase 7 — Design, SEO and launch

- Arabic and English landing pages now describe twelve AI systems and the four paid plans.
- Arabic and English draft pages exist for Terms, Privacy, and Refunds/Cancellation. They are explicitly drafts and require specialist legal review before commercial launch.
- Sitemap includes the legal pages; robots.txt excludes owner/workspace pages. Favicon, metadata and social/SEO groundwork exist.
- No Lighthouse scores, cross-device browser checks, custom domain, legal sign-off or commercial launch verification were completed.
- GitHub Pages currently uses the GitHub-hosted URL; no custom domain is configured.

## Current blockers requiring owner/provider action

1. Configure Supabase Auth SMTP and verify the owner/workspace redirect URLs.
2. Add/verify Twilio Verify credentials and test phone OTP.
3. Add/verify the AI provider API key in Supabase Secrets and run the provider test.
4. Confirm required Supabase service-role environment secret availability for server-side payment/admin functions.
5. Choose and complete KYC for a payment provider that supports the operating country; add the bank/payout details and live credentials only after test mode succeeds.
6. Complete legal review and supply the legal operating entity/contact details required by the target markets.
7. Provide a custom domain and DNS records if a branded domain is desired.
8. Perform live browser tests for owner login, customer registration, two-tenant isolation, document upload, AI response, payment test mode and subscription lifecycle.

## Operational decisions

- Keep the four requested paid prices; deactivate the $1,300 Ultimate tier.
- Use exact registered system keys for plan enforcement; do not map unregistered aliases to a lower-tier system.
- Keep manual transfers pending owner verification.
- Never expose secret values in frontend code or this status file.
- Do not call the platform commercially ready until live browser and provider tests pass.


## Update — 2026-12-15: additional plan and mobile-app preparation

- Existing platform retained; no separate product or replacement database was created.
- Supabase paid plans now contain five active tiers: Starter $400, Growth $500, Professional $600, Business $700, Enterprise $1,300 per month. Existing 48-hour free trial remains active.
- Current server-side plan request/token caps are Starter 100/100,000; Growth 300/300,000; Professional 700/700,000; Business 1,500/1,500,000; Enterprise 3,000/3,000,000. These are the configured caps, not guarantees of model-provider availability.
- Public subscription-request constraint now accepts the $1,300 option.
- Arabic public pricing cards and request selector now show all five tiers. English public pricing was updated to match. Owner-side plan validation now accepts the exact five plan names and prices.
- Added `mobile/` Expo React Native project for Android and iOS, configured to open the existing customer workspace and share its existing authentication/database. Owner console is not exposed in the mobile app navigation.
- Mobile app status: source scaffold committed; no Android APK/AAB or iOS IPA has been built, signed, device-tested, or published to Google Play / Apple App Store. EAS/Expo account, store developer accounts, app review, final app icon/splash, and device QA remain required.
- Native wrapper is an initial delivery shell, not a claim that every web feature is native or that store review is guaranteed. Validate WebView login persistence, OTP, file uploads/downloads, video playback, and external navigation on real devices.
- Existing global-launch blockers remain: live AI provider key/test, Twilio OTP, licensed payment provider, video file upload to Storage, legal review, and end-to-end browser/device QA. Do not advertise these as completed.


## Verified operational snapshot — 2026-12-15 (supersedes conflicting older entries above)

- The live `public.plans` table was queried directly. Active USD plans are: Free Trial 48h $0; Starter $400; Growth $500; Professional $600; Business $700; Enterprise $1,300. Their configured monthly request/token caps are 40/40,000; 100/100,000; 300/300,000; 700/700,000; 1,500/1,500,000; and 3,000/3,000,000 respectively. This supersedes the earlier four-tier and inactive-Ultimate statements in the historical sections above.
- Current database counts: customers 0; organizations 0; subscriptions 0; payment requests 0; payments 0; knowledge-base records 0; AI usage records 3 (historical failures, not successful AI service usage).
- Storage buckets confirmed: `organization-documents` is private (10 MiB limit); `customer-guide-videos` is public (50 MiB limit). The video bucket currently contains 0 objects. The customer-facing 40-item player is present in `workspace.html`, but all 40 MP4 files remain unpublished and playback is not live.
- Supabase currently lists 13 active Edge Functions, including `ai-gateway` v28, `test-ai-providers` v2, `send-phone-code` v15, `check-phone-code` v15 and `submit-payment-request` v14. An ACTIVE deployment is not proof that its external provider credentials work.
- The current Security Advisor still reports 17 authenticated-executable SECURITY DEFINER RPC warnings, plus leaked-password protection disabled and email OTP expiry longer than one hour. Do not remove RPC access blindly: the application depends on authenticated RPCs and each requires function-by-function authorization review. These findings remain open.
- The current Performance Advisor initially reported two unindexed foreign keys on `owner_growth_leads.created_by` and `owner_growth_search_runs.created_by`. Covering indexes were added to both tables and confirmed in `pg_indexes`; the subsequent Advisor response no longer reported unindexed foreign keys. Remaining unused-index notices are informational and should not be removed without workload evidence.
- The existing `ai-gateway` code uses `AI_API_KEY` and defaults to the Gemini OpenAI-compatible endpoint/model. No successful live provider response has been established. Keep AI service marked unverified until the authenticated provider test returns success and a real customer request is completed.
- Payment requests remain manual bank/Orange Money transfer submissions pending owner verification. There is no card processor, recurring checkout, signed payment webhook or automated settlement. No revenue has been recorded.
- The Expo mobile folder remains a source scaffold only; no signed Android/iOS builds or store releases have been produced.
- The GitHub Pages workflow is configured to run syntax checks and deploy the root artifact on pushes. The workflow run for the latest customer video-list code commit was still `pending` at the last check; the Pages deployment and live page therefore remain unverified.
- Commercial readiness remains BLOCKED pending successful AI provider testing, live auth/OTP delivery, customer journey tests, payment-provider integration, video publication, security remediation, legal review, and Android/iOS build/device/store QA.


## Verified deployment update — 2026-12-15

- GitHub Actions run #524 for commit `c0054e974151210b3b9be70ebffd734a9fffa637` completed with conclusion `success` at 2026-12-14 23:42 UTC.
- This supersedes the earlier note in the operational snapshot saying the latest Pages workflow was pending.
- Workflow success confirms the configured build/deploy job completed; it does not by itself prove customer login, database access, video playback, AI responses, payments, or every live page interaction works.
- The 40 customer-guide MP4 files are still not uploaded to Supabase Storage (bucket object count last verified as 0).
- HyperPay contact form was submitted by the owner and the confirmation message indicated that HyperPay would contact them. Merchant approval, credentials, payout setup, and integration remain pending.


## تصحيح وتحقق إضافي — 2026-12-15

- تم التحقق مباشرة من جدول `public.plans`: الباقات النشطة هي Free Trial 48h ($0)، Starter ($400)، Professional ($500)، Business ($600)، Enterprise ($700)، Ultimate ($1,300). حدود الطلبات/الرموز الشهرية للمدفوعة: 100/100,000؛ 300/300,000؛ 700/700,000؛ 1,500/1,500,000؛ 3,000/3,000,000 على الترتيب.
- تم العثور على اختلاف سابق في أسماء الباقات على الصفحة العامة: كانت تعرض Growth وتزيح أسماء الباقات الأعلى. تم تصحيح البطاقات العربية لتطابق أسماء وأسعار قاعدة البيانات، وتصحيح قائمة الباقات الإنجليزية لتطابقها مع الحدود الفعلية.
- فحص قاعدة البيانات الحالي: 35 من 35 جدولاً عاماً عليها RLS. عدد العملاء 0، المؤسسات 0، الاشتراكات 0، طلبات الاشتراك العامة 1، وسجلات قاعدة المعرفة 0. لا توجد بيانات عملاء فعلية حالياً.
- فحص Storage: حاوية `customer-guide-videos` لا تحتوي أي ملفات حالياً (0 objects). واجهة قائمة الفيديوهات موجودة، لكن ملفات الفيديو لم تُرفع بعد ولا تظهر كمحتوى قابل للتشغيل حتى اكتمال الرفع.
- Security Advisor الحالي: 17 تنبيهاً لدوال SECURITY DEFINER قابلة للتنفيذ من المستخدمين المسجلين، و6 جداول داخلية عليها RLS دون سياسات (وصولها مغلق افتراضياً). لا تُلغَ صلاحيات RPC عشوائياً؛ يلزم تدقيق كل دالة وتأكيد سبب استخدامها قبل أي تغيير. إعدادات حماية كلمات المرور المسربة وانتهاء OTP ما زالت تحتاج ضبطاً.
- Performance Advisor الحالي لا يعرض تحذيرات أداء تشغيلية؛ يعرض فقط فهارس غير مستخدمة كمعلومات، ولا ينبغي حذفها دون دليل من حمل العمل.
- آخر GitHub Pages workflow المرصود قبل هذا التصحيح كان run #525 وحالته success. يلزم انتظار وفحص workflow الناتج عن هذا التحديث للتحقق من نشر التصحيحات.
- لا تزال اختبارات المتصفح الحي، تسليم البريد والرسائل، نجاح مزود AI، رفع الملفات، وعمليات العميل الفعلية غير مثبتة. لا يُعد نجاح GitHub Actions دليلاً على عمل هذه التكاملات.


## AI expansion phase — 2026-12-16

- Activated the existing `voice_meetings` AI system. Its current capability is meeting agenda preparation, minutes, and analysis of supplied transcripts/text; it does **not** place calls, record live meetings, or transcribe live audio.
- Added browser speech dictation and text-to-speech controls to the customer workspace where supported by the user's browser and microphone permissions. These controls do not constitute live conference recording.
- Added the unified `hotel_operations` assistant covering front desk, guest services, reservations planning, concierge, housekeeping, maintenance, food and room service, events, spa, complaints, quality, shifts, and operational reporting. Live PMS/booking/housekeeping actions still require external integrations.
- Added `retail_operations`, `hr_operations`, `finance_operations`, and `project_operations` assistants with explicit safeguards against claiming unconnected actions.
- AI catalogue now contains 18 active systems. Plan entitlements were updated: Professional includes meeting assistance; Business adds retail, HR, and project operations; Enterprise and Ultimate additionally include the unified hotel and finance assistants.
- Customer workspace selector and owner AI catalogue were updated. A secure owner-only **Test AI Provider** control now invokes the existing authenticated `test-ai-providers` function without exposing secrets.
- Provider connectivity is **not yet verified**. The three historical AI requests recorded `provider_network_error`; a live provider test requires an authenticated owner session. Do not describe AI responses as operational until that test succeeds.
- Latest frontend validation workflow passed for commit `06ba5097d414d8089a53bb2093da1faf90106bcf`. GitHub Pages deployment workflow was still pending at last check.


## 2026-12-16 — Subscription tiers and optional AI add-ons
- Preserved the existing monthly subscription prices: Starter $400, Professional $500, Business $600, Enterprise $700, Ultimate $1,300.
- Updated the plan catalog descriptions and server-side system entitlements: Starter 4 systems; Professional 7; Business 12; Enterprise 15; Ultimate all 18 active AI systems.
- Ultimate remains $1,300/month and is now the all-systems tier, with 3,000 monthly AI requests and 3,000,000 monthly tokens.
- Added ten optional add-ons to the database: company AI manager ($100), unified messaging ($100), CRM ($50), smart bookings ($50), accounting/invoices ($50), AI website builder ($100), global translator ($50), business automation ($100), employee/task management ($50), and growth advisor ($100).
- Added a $499/month bundle for the ten new add-ons (individual total $750/month).
- Existing specialized add-ons for inventory/purchasing ($90) and hotel/restaurant operations ($150) remain available.
- Added an add-on catalogue to the customer workspace and a public Arabic pricing section; clarified the existing tier labels in the public request form.
- Important: add-on catalogue/pricing and plan entitlements are configured, but purchase-to-subscription activation, payment gateway settlement, and external channel integrations still require implementation and live testing. Do not represent these add-ons as fully operational integrations until tested.


## 2026-12-16 — Include new business capabilities inside each existing tier
- Clarified the requested packaging model: the ten new capabilities are bundled progressively into the five existing subscription tiers; they are not sold as separate $50/$100 add-ons.
- Kept tier prices unchanged: Starter $400, Professional $500, Business $600, Enterprise $700, Ultimate $1,300.
- Updated plan descriptions and synchronized included_system_ids with plan_limits.allowed_system_ids. Starter 4 systems; Professional 7; Business 12; Enterprise 15; Ultimate all 18.
- Deactivated the newly created standalone add-on catalogue entries and bundle so the new features are not separately priced.
- Updated the public pricing cards to list the included capabilities per tier and removed the separate add-on price section; removed the standalone add-on panel from the customer workspace.
- Capability limitations are stated accurately: the current AI systems provide assistance/drafting/analysis; live multi-channel messaging, full CRM records, autonomous booking operations, legally compliant invoicing/ledger workflows, site publishing, and external service connections still require implementation and live tests.


## 2026-12-16 — Refocus packages on general business growth
- Supersedes the earlier 18-system count: the restaurant-specific assistant was deactivated and removed from customer workspace selection and plan entitlements.
- Kept the five existing prices unchanged: Starter $400, Professional $500, Business $600, Enterprise $700, Ultimate $1,300 per month.
- Verified current active system entitlements: Starter 4, Professional 7, Business 11, Enterprise 14, Ultimate 17. Database plan arrays and server limits are synchronized.
- Repositioned package descriptions around marketing, sales, lead follow-up, customer retention, company/market analysis, forecasting, procurement, finance, HR, project workflows, automation, cybersecurity risk guidance, contract review, quality analysis, and voice reception subject to telephony integration.
- Removed the restaurant assistant from the customer AI selector. Restaurant/cafe-specific packaging is no longer offered.
- Important implementation boundary: the eight additional capability ideas are represented in package/service descriptions and mapped to existing AI-assisted workflows; they are not eight newly built, independently tested backend engines. Cybersecurity monitoring, live voice reception, procurement execution, and external platform connections need dedicated implementation and live testing before being advertised as fully operational.


## 2026-12-16 — Expanded marketing, hotel, language and security packages
- Added 14 AI system records: global translation, multilingual voice reception, marketing strategy, campaign optimization, sales pipeline, market intelligence, hotel front desk, hotel reservations, hotel housekeeping, hotel revenue, company management, procurement, cybersecurity assessment, and quality assurance.
- Synchronized plan entitlements and server-side limits: Starter 7, Professional 16, Business 27, Enterprise 31, Ultimate all 31 active systems.
- Preserved monthly prices: $400 / $500 / $600 / $700 / $1,300.
- All five tiers include multilingual translation and a multilingual voice-reception workflow. Actual phone calls require a compatible telephony/voice provider, permissions and live tests.
- Hotel capabilities progress from guest information in Starter, reception/reservations in Professional, housekeeping/revenue in Business, and full hotel operations in Enterprise/Ultimate.
- Enterprise and Ultimate include cybersecurity assessment guidance for accounts and databases. This is not live monitoring or automatic protection; production security requires a separate technical review of RLS, access policies, secrets, backups, logging and penetration testing.
- Updated Arabic public services/pricing, customer AI selector, and English tier summaries. Restaurant assistant remains inactive; no restaurant/cafe package is offered.
- The new assistant definitions and plan entitlements do not prove provider connectivity or external execution. Hotel PMS, telephony, ad platforms, CRM and procurement integrations still require implementation and live tests.


## 2026-12-16 — Ultimate exclusive executive capabilities
- Added three Ultimate-only systems: executive strategy copilot, global expansion advisor, and multi-agent workflow coordinator.
- Ultimate now includes all 34 active AI systems. Enterprise retains 31 systems; other tier entitlements and prices remain unchanged.
- Added the three systems to the customer workspace selector and public services/pricing copy.
- These assistants provide planning and coordination; autonomous external agent execution is not claimed without tool integrations and successful live tests.

## Phase 7 — Owner AI Growth Agent (2026-12-16)

### Implemented / verified in backend and repository
- The owner-only growth workspace exists at `owner-growth.html` and is embedded in the owner console. It is marked `noindex,nofollow,noarchive`.
- Existing Supabase tables `owner_growth_leads` and `owner_growth_activities` are RLS-enabled and have admin-only policies. The lead records include company, website, source URL, public contact email, business need, proposed solution, outreach draft, fit score, follow-up metadata, consent basis, trial consent and do-not-contact fields.
- Existing active Edge Functions `search-owner-prospects` and `research-owner-lead` implement Tavily web search and AI analysis of public company information. They require the owner/admin JWT and server-side `TAVILY_API_KEY` and `AI_API_KEY`; they do not invent email addresses or contact people.
- Existing trial workflow prepares a 48-hour offer, records an explicit customer acceptance, and only then invokes `activate-customer-trial`. This is not an automatic customer account creation flow.
- Added active Edge Function `send-owner-growth-outreach` (version 1, JWT required). It sends one owner-approved email via Resend only after a legal basis/source is recorded, a public business email and draft exist, the lead is not on the do-not-contact list, and no email was logged for that lead in the preceding 24 hours. It logs a successful provider response and updates last-contacted status.
- Updated `owner-growth.html` to collect a contact legal-basis/source note and add an explicit one-message send action with a confirmation prompt. No message is sent automatically or in bulk.

### Not yet live / must be completed before calling the sales agent operational
- GitHub Pages deployment for the owner-growth UI changes is pending workflow run #573 (`49842093364`) at the time of this update; live browser verification is not yet complete.
- Resend credentials and a verified sender domain are not available to inspect or configure through the connected tools. Therefore real outbound email delivery is NOT verified and the new send function will fail closed with a configuration message until `RESEND_API_KEY` and `RESEND_FROM_EMAIL` are added as Supabase Edge Function secrets.
- Gemini/Tavily provider availability and quota are not verified in this session. Existing UI provides a real provider test, but it has not been run with the owner's authenticated browser session.
- Follow-up dates are currently recorded in the database; there is no verified scheduled worker that sends automatic follow-ups.
- Payment requests remain manual bank transfer / Orange Money review. No verified live payment-gateway webhook or bank reconciliation is connected. The system must not infer receipt of funds from a customer-submitted transfer reference.
- Paid subscription activation after verified payment still needs a secure payment-provider webhook or an owner-reviewed reconciliation action. Trial consent and account linking are separate prerequisites.
- There is no verified automatic global prospect crawl, autonomous negotiation, WhatsApp/SMS outbound channel, or end-to-end conversion test. Search is owner-triggered by country and industry; email is individually confirmed by the owner.
- Do not describe this phase as fully automated or production-ready until provider secrets, domain verification, scheduling, payment webhooks, abuse controls, legal review by target country, and end-to-end tests are complete.


## Verified checkpoint — 2026-12-16 (after Owner Growth Agent deployment)

- GitHub Pages workflow run #574 (run ID `49842160496`) for the Owner Growth Agent commit completed successfully. All workflow steps passed, including JavaScript syntax checks for `app.js` and `workspace.js`, Pages artifact upload/indexing, and the Deploy step. This confirms the GitHub Pages deployment workflow completed; it does not substitute for an authenticated end-to-end browser test.
- Supabase project status is `ACTIVE_HEALTHY`.
- Supabase currently lists 13 active Edge Functions. Relevant deployed versions include `ai-gateway` v29, `test-ai-providers` v2, `search-owner-prospects` v8, `research-owner-lead` v8, `send-owner-growth-outreach` v1, `activate-customer-trial` v9, `send-phone-code` v15, and `check-phone-code` v15. Active deployment alone does not prove provider secrets or live message delivery.
- A fresh database read confirms six active plans: Free Trial 48h $0, Starter $400, Professional $500, Business $600, Enterprise $700, and Ultimate $1,300 per month.
- A fresh table inventory reports 35 public tables, all with RLS enabled. The current policy inventory shows explicit policies on most public tables and five Storage object policies; tables with RLS enabled but no applicable policy remain closed by default and still need policy review.
- A fresh Storage inventory confirms `customer-guide-videos` is public but contains 0 objects; `organization-documents` is private and also contains 0 objects. The customer video player is therefore a prepared interface only; the 40 videos are not uploaded.
- No live owner/customer browser journey, successful AI-provider response, real outbound email, SMS/WhatsApp delivery, payment settlement, or payment-webhook activation was performed in this checkpoint. These remain blocked on provider credentials, account setup, and authenticated testing.
- DNS/custom-domain resolution and public search-result appearance remain unverified from this execution environment. Do not mark them fixed based only on a successful GitHub Pages workflow.


## Security advisor review — 2026-12-16

- Latest Supabase Security Advisor reports 6 internal throttle/audit tables with RLS enabled but no policies: `auth_audit_events`, `phone_otp_ip_throttle`, `phone_otp_pending`, `phone_otp_throttle`, `public_request_rate_limits`, and `public_subscription_request_throttle`. These are closed to ordinary API roles by default; do not add broad client policies merely to silence the advisory. Their intended service-only access should be confirmed against each Edge Function before any change.
- Security Advisor reports 17 authenticated-executable SECURITY DEFINER functions. I inspected the definitions of the payment approval, subscription activation/renewal, customer trial workspace creation, owner usage summary, and customer subscription-save RPCs. The inspected functions use owner/admin checks and/or verified-session checks; payment approval also requires a pending request and an active plan. These warnings still require per-function privilege review and adversarial API tests; no broad EXECUTE grants or policies were changed.
- Two Auth configuration warnings remain: leaked-password protection is disabled, and email OTP expiry exceeds one hour. These settings require Auth dashboard/configuration access not exposed through the current connected actions; they remain unresolved.
- Supabase Health Advisor currently reports no findings. This is not a substitute for penetration testing, backup/restore testing, or live browser tests.


## Cleanup deployed — 2026-12-16

- Removed the obsolete `restaurant_support` system prompt from the active `ai-gateway` Edge Function and redeployed it as version 30 with JWT verification still required.
- Verified the deployed function is ACTIVE, the obsolete prompt is absent from its source, and the database record `restaurant_support` remains inactive. No other AI gateway logic or plan prices were changed.


## Step 1 — initial security review — 2026-12-16

- Rechecked Supabase Security Advisor: 6 internal rate-limit/audit/OTP tables have RLS enabled with no policies; these should remain closed to client roles unless a specific Edge Function access requirement is demonstrated.
- Rechecked 17 SECURITY DEFINER RPC warnings and their grants. Admin/payment/subscription operations are callable by authenticated users at the SQL grant layer, but inspected critical routines enforce admin identity and verified-session checks internally. Service-only throttling/OTP helpers are not granted to authenticated. Do not revoke the entire set: several are required by authenticated customer and owner workflows. Continue per-function review and negative authorization testing before changing grants.
- Reviewed key RLS policies for profiles, customers, organizations, members, subscriptions, payments, AI conversations/messages, and owner-growth leads/activities. Policies generally scope access to the user's own records, organization membership, or admin role, and require verified sessions on sensitive tables.
- Important verification: `profiles_update_access` permits updates to a user's own profile row, but `authenticated` does not have column-level UPDATE privilege on `profiles.role`, `phone_verified`, or encrypted/verification fields. This blocks direct self-promotion through a role-column update under the current grants. Keep this column restriction intact.
- No database permissions or policies were modified during this review, to avoid breaking owner/customer access without a complete per-function dependency map.
- Remaining actionable auth settings: leaked-password protection is disabled and email OTP expiry is longer than one hour. The currently connected Supabase actions do not expose Auth configuration changes; these require the Supabase Auth dashboard. No live adversarial tests with separate customer accounts have been performed yet.


## Owner console button audit — 2026-12-16

- Audited the owner-console HTML controls and their JavaScript bindings. All 16 HTML forms have corresponding submit handlers; navigation tabs, dashboard shortcuts, chart-period selectors, settings tabs, AI feature selectors, and dynamically rendered customer/plan/payment actions have delegated or direct handlers in `app.js`.
- Found obsolete restaurant/cafe shortcut cards in the owner AI catalogue. Removed those retired actions and replaced legacy shortcut IDs with currently active systems: `hr_operations`, `hotel_reservations`, `retail_operations`, and `marketing_strategy`. Kept active systems such as `document_analysis`, `business_reports`, `hotel_guest`, and `sales_followup` mapped to their matching IDs.
- Queried Supabase `ai_systems`: the replacement IDs are active. The catalogue now contains no `restaurant_*` feature buttons. Updated the cache-busting version to `20261216-owner-buttons-audit-7`.
- Frontend commit: `f0dec4f1da33eb3c555f5e331d4ee9ebe6cab51f`. GitHub Pages workflow run #581 (`49855158318`) was still in progress at the time of this note; confirm its final result before calling the update deployed.
- Limitation: this is a source-level wiring audit, not a live browser click-through of every control. Database writes, authenticated owner flows, and AI-provider responses still need live tests. Do not claim all buttons are verified operational until those tests pass.


## 2026-12-16 — Owner-only phone app and customer request inbox
- Added a separate installable PWA for the owner console: `owner.webmanifest` and `owner-sw.js`; it opens only the owner console and checks for app updates on launch.
- Owner app clears its previous persisted owner session on app open, so the owner must enter email and password again. Phone OTP remains disabled for owner access as requested.
- Added `customer_requests` with row-level security: authenticated organization members can create/read their own organization's requests; only platform admins can update statuses. Table is enabled for Supabase Realtime.
- Added a customer workspace form to send requests to the platform owner and view request history.
- Added owner inbox sections for website subscription requests and customer workspace requests, with status updates and realtime refresh. Owner dashboard also loads customer bookings.
- Verified Supabase table exists, RLS is enabled, and both request tables are in the Realtime publication.
- GitHub Pages deployment workflows are still running for the latest PWA and login commits at the time of this note; browser-level installation and live end-to-end customer submission still require a real device/customer session.

## مراجعة لوحة العملاء وصندوق الوارد — 2026-12-16

- أضيف خيار مستقل باسم **صندوق الوارد** إلى القائمة الجانبية للمالك، مع اختصار واضح في الصفحة الرئيسية وعدّاد للطلبات الجديدة.
- نُقلت طلبات الاشتراك العامة وطلبات العملاء المباشرة والحجوزات الواردة إلى صفحة صندوق الوارد المستقلة؛ بقي سجل المدفوعات وطلبات التحويل في صفحة المدفوعات.
- رُبط عدّاد الوارد بالطلبات الجديدة من العملاء وطلبات الاشتراك الجديدة والحجوزات المعلقة، ويُحدّث عبر إعادة تحميل البيانات وRealtime.
- تدقيق المصدر: جميع أزرار لوحة العميل الـ25 ذات المعرّفات لها معالجات أو مستمعات أحداث؛ أزرار الفيديو السابق/التالي مرتبطة أيضاً. جميع نماذج العميل الـ12 لها معالجات إرسال.
- سياسات RLS على `customer_requests` و`public_subscription_requests` مفعّلة؛ كلا الجدولين ضمن Supabase Realtime. يمكن للمالك قراءة الطلبات وتحديث حالتها، ويقتصر إدخال طلب العميل على حسابه وعضوية/ملكية مساحة العمل.
- تم تصحيح تحقق أسعار الباقات ليطابق Starter 400، Professional 500، Business 600، Enterprise 700، Ultimate 1300 دولار، وتم تحسين عرض الاشتراك المنتهي ومنع تفعيله بتاريخ منقضٍ دون تجديد.
- حالة قاعدة البيانات عند المراجعة: لا توجد مؤسسات أو اشتراكات أو طلبات عميل مباشرة بعد؛ يوجد طلب اشتراك عام واحد بحالة جديدة. لذلك لم يُنفذ اختبار عميل حقيقي من تسجيل الدخول حتى ظهور الطلب في لوحة المالك؛ يلزم وجود حساب عميل/مساحة عمل فعلية لإكمال اختبار end-to-end.
- حالات الاشتراك المسموح بها حالياً في قاعدة البيانات: pending وactive وexpired وcancelled. توسيعها إلى حالات مثل past_due أو suspended يحتاج تغييراً مستقلاً ومراجعاً لقيد قاعدة البيانات.
- فحص JavaScript ورفع الموقع ونشر GitHub Pages نجح في Workflow #601 على commit `4273f44ef279f21cda7155aea303e9bf9ffb4f39`.
- أظهر فحص Supabase Security Advisors تحذيرات عامة قائمة (منها حماية كلمات المرور المسربة وانتهاء OTP وبعض دوال SECURITY DEFINER)؛ لم تُغيّر هذه الإعدادات ضمن هذه المرحلة لتجنب التأثير على تسجيل الدخول والصلاحيات دون مراجعة منفصلة.

## Independent audit update — 2026-12-17

- Re-inspected the connected GitHub repository and live Supabase project.
- Supabase public schema currently contains 37 tables; the previously recorded baseline of 35 is stale. A fresh detailed table inventory showed RLS enabled on the returned public tables; this check does not replace a policy-by-policy security audit.
- Current live row counts: customers 0; organizations 0; subscriptions 0; customer_requests 0; payments 0; ai_usage 3. No completed real customer onboarding or paid subscription is evidenced by these counts.
- Active plans confirmed directly in public.plans: Free Trial 48h $0, Starter $400, Professional $500, Business $600, Enterprise $700, Ultimate $1,300.
- Storage inventory: public bucket customer-guide-videos has 0 objects (50 MiB per-file limit); private bucket organization-documents has 0 objects (10 MiB per-file limit). The 40-item customer video player is only a prepared interface; its MP4 files are not published.
- Phone OTP functions send-phone-code and check-phone-code are ACTIVE at version 16. Source inspection confirms they depend on TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN, and TWILIO_VERIFY_SERVICE_SID; both SMS and WhatsApp are routed through Twilio Verify. If any required secret is missing, the send/check path returns a configuration error. Secret values cannot be inspected or set through the connected actions available in this session. No real SMS or WhatsApp delivery was tested.
- Customer email OTP is implemented through Supabase Auth. SMTP configuration and Resend sender-domain verification cannot be inspected or changed through the connected actions available in this session. No end-to-end email delivery was tested.
- The AI gateway and provider-test functions are deployed, but no successful live AI provider response has been verified in this audit. Provider secret values and billing status are not exposed by the connected actions.
- The public customer workspace contains the email OTP → password setup → phone OTP flow and separate SMS / WhatsApp buttons. It still depends on the external provider configuration above.
- No new customer data was created, no existing data was deleted, and no authentication or security requirements were weakened during this audit.
- Commercial readiness remains BLOCKED. Required external dependencies and tests include verified SMTP sender and delivery, Twilio Verify credentials and SMS/WhatsApp delivery, successful AI provider test, publication of the 40 video files, live owner/customer browser journeys, payment-gateway approval and webhook integration, and final security/legal review.

## Independent checkpoint — 2026-12-19 (latest live inspection; supersedes older conflicting snapshots)

- Supabase project `ldqyfoydrlktvzgcxiqn` reports `ACTIVE_HEALTHY`.
- Current live plan table contains six active USD tiers: Free Trial 48h $0, Starter $400, Professional $500, Business $600, Enterprise $700, Ultimate $1,300 per month. No Growth tier was returned by the current live query.
- Current counts: customers 0; organizations 0; subscriptions 0; members 0; public subscription requests 3; AI system records 35. The owner confirmed the three public requests are personal test submissions, not real leads or customers. AI usage rows include historical failed attempts; do not count them as successful AI service.
- The public landing page source submits requests to `public_subscription_requests`. RLS is enabled; anonymous users can insert, while owner-only policies govern reading/updating.
- The `ai-gateway` Edge Function is ACTIVE at version 31 with JWT verification enabled. Its source requires the server-side secret `AI_API_KEY`; secret presence/value and a successful provider response were not verifiable with the connected actions.
- Security Advisor currently returns 17 authenticated-executable `SECURITY DEFINER` RPC warnings, plus two Auth warnings: leaked-password protection disabled and email OTP expiry above the recommended threshold. Do not blanket-revoke RPC execution; review each function's authorization logic and dependencies before changing grants.
- No code deployment or database mutation was performed during this inspection. Public Pages content and owner/customer flows were not live-browser tested in this checkpoint.
- Commercial launch remains unverified: no genuine customers or paid subscriptions; AI provider, email/SMS delivery, payments, external actions and complete browser journeys require live end-to-end tests.


## تنفيذ ومراجعة مباشرة — 2026-12-19

### ما تم التحقق منه في هذه الجلسة
- مشروع Supabase `ldqyfoydrlktvzgcxiqn` حالته الحالية `ACTIVE_HEALTHY`، والمنطقة `eu-central-1`.
- قائمة Edge Functions تعرض 13 وظيفة بحالة `ACTIVE`، ومنها `ai-gateway` بالإصدار 31، و`ai-provider-status` بالإصدار 14، و`test-ai-providers` بالإصدار 3، و`business-ai-assistant` بالإصدار 18.
- تمت قراءة كود `ai-gateway`: يتطلب جلسة مستخدم صحيحة، يتحقق من النظام والصلاحيات وحدود الاستخدام، ويقرأ مفتاح المزوّد من سر الخادم `AI_API_KEY`. عند غياب المفتاح يعيد `AI_PROVIDER_NOT_CONFIGURED`؛ لا يجوز وضع المفتاح في ملفات الواجهة.
- تمت قراءة `ai-provider-status`: فحص وجود المفتاح يتطلب جلسة مالك صالحة؛ لم يتم استدعاؤه دون رمز دخول المالك، لذلك حالة المفتاح وصلاحيته ما زالتا غير مثبتتين.
- فحص Security Advisor الحالي يعرض 17 تحذيراً لدوال `SECURITY DEFINER` قابلة للاستدعاء من المستخدم المسجل، وتحذير حماية كلمات المرور المسربة، وتحذير مدة صلاحية OTP. لم تُلغَ أي صلاحيات ولم تُجرَ تغييرات تخمينية على قاعدة الإنتاج.
- ملف `package.json` غير موجود في جذر المستودع؛ لا يُفترض أن المشروع يستخدم npm أو أن هذا خطأ بحد ذاته، لأن النشر السابق يعتمد صفحات ثابتة وملفات JavaScript مباشرة.

### ما أُنجز وما لم يُنجز
- أُنجز فحص مباشر لحالة Supabase، وقائمة الوظائف، وكود بوابة الذكاء الاصطناعي، والتنبيهات الأمنية.
- لم يُنفّذ بعد اختبار طلب ذكاء اصطناعي حي، أو تسجيل دخول متصفح، أو إرسال بريد/SMS، أو حجز خارجي، أو دفع حقيقي؛ هذه النتائج لا يمكن إعلانها ناجحة دون جلسة اختبار ومزود فعّال.
- لم تُعدّل أسرار Supabase أو إعدادات Auth أو سياسات قاعدة البيانات في هذه الجلسة. السبب هو أن هذه تغييرات حساسة ولا يجوز تنفيذها عشوائياً أو تعطيل وظائف يعتمد عليها العملاء.

### الخطوة التنفيذية التالية
1. مراجعة دوال SECURITY DEFINER السبع عشرة واحدةً واحدةً مع تعريفاتها وقيودها قبل أي تعديل.
2. مراجعة تدفق استدعاء `ai-gateway` من واجهة العميل واختبار أخطاء الإعداد بطريقة لا تكشف الأسرار.
3. إجراء اختبارات قبول آمنة لتدفق طلب العميل وصندوق وارد المالك وعزل المؤسسات، ثم توثيق كل نتيجة منفصلة.
4. إبقاء الإطلاق التجاري محجوباً حتى نجاح اختبار مزود الذكاء الاصطناعي والبريد/الهاتف والدفع والأمن والرحلة الكاملة للعميل.

**حالة الإطلاق التجاري: غير جاهز/غير مثبت.** وجود وظائف منشورة أو نجاح النشر لا يثبت وحده أن الخدمات الخارجية تعمل أو أن المنصة جاهزة للبيع.

## تنفيذ إضافي — 2026-12-19 (بعد آخر فحص)
- تم تعديل `app.js` لتحميل جميع السجلات التاريخية في `organizations` و`public_subscription_requests` و`customer_requests` و`bookings` على دفعات من 500 سجل، بدلاً من الاعتماد على حد استجابة واحد.
- تم تحديث مرجع ملف JavaScript في لوحة المالك لتجاوز النسخة المخبأة.
- فحص JavaScript ونشر GitHub Pages للالتزام `8079278a505eb3c76b5e394e75532d8dab33bb02` اكتمل بنجاح: https://github.com/aalazzam312-dot/ahmed-global-ai/actions/runs/50417831913
- جدول الباقات يحتوي على ست باقات نشطة بالدولار: تجربة مجانية 48 ساعة، Starter $400، Professional $500، Business $600، Enterprise $700، Ultimate $1,300.
- يوجد 35 نظام ذكاء اصطناعي في الجدول؛ 34 مفعّلاً و`restaurant_support` غير مفعّل.
- الأعداد الحالية: صفر عملاء، صفر مؤسسات، صفر اشتراكات، صفر حجوزات، صفر طلبات دعم؛ توجد 3 طلبات اشتراك عامة أكد المالك أنها تجارب شخصية وليست عملاء.
- تمت مراجعة كود بوابة الذكاء الاصطناعي وفحص المزود. يلزم سر الخادم `AI_API_KEY`، ولم يثبت وجود مفتاح صالح أو نجاح رد حي من المزود؛ لذلك لا يمكن إعلان الذكاء الاصطناعي جاهزاً بالكامل.
- البريد وSMS/WhatsApp وفيديوهات الشرح الأربعون والاختبارات الحية للمالك والعميل ومراجعة الأمان ما زالت غير مكتملة. الدفع مؤجل حسب طلب المالك.
- لم تُنشأ بيانات وهمية ولم تُخفّض ضوابط الدخول أو الصلاحيات ولم تُغيّر سياسات قاعدة البيانات.


## فحص إضافي مباشر — 2026-12-19 (جلسة متابعة)

- تأكد الوصول إلى المستودع الصحيح `aalazzam312-dot/ahmed-global-ai` والفرع الافتراضي `main`. الملف التنفيذي الرئيسي للوحة المالك هو `app.js`؛ لا يوجد `package.json` في جذر المستودع، وهذا متسق مع نشر صفحات ثابتة ولا يُعد وحده عطلاً.
- تمت مراجعة مصدر `app.js`: يستدعي `ai-gateway`، ويستدعي `send-phone-code` و`check-phone-code`، ويعرض إجراءات الاتصال عبر `tel:` والبريد عبر `mailto:` وواتساب عبر `wa.me` عند توفر أرقام العملاء. هذا يثبت وجود مسارات الربط في الكود فقط، وليس وصول رسالة أو إجراء مكالمة حقيقية.
- تمت مراجعة مصدر `send-phone-code`: يعتمد على الأسرار الثلاثة `TWILIO_ACCOUNT_SID` و`TWILIO_AUTH_TOKEN` و`TWILIO_VERIFY_SERVICE_SID`، ويدعم قناتي SMS وWhatsApp عبر Twilio Verify. لم تُرسل رسالة اختبار لأن صلاحية الأسرار ووجود رقم اختبار مخوّل لم يُثبتا.
- تمت مراجعة مصدر `test-ai-providers`: يمكنه اختبار مزود الذكاء الاصطناعي وTavily فعلياً، لكنه يتطلب جلسة مالك موثقة. لم يتم تجاوز هذا الشرط أو إنشاء جلسة بديلة.
- تمت مراجعة مصدر `ai-gateway`: يتطلب `AI_API_KEY` في أسرار الخادم ويستخدم نموذج `AI_MODEL` (الافتراضي `gemini-2.5-flash`). لا يجوز وضع مفاتيح المزود في ملفات الواجهة أو المستودع.
- استعلام سجل وظائف Edge Functions خلال آخر 24 ساعة لم يُرجع سجلات من `function_edge_logs`؛ المصادر المتاحة في نافذة السجل كانت `pgbouncer_logs` و`postgres_logs` فقط. لذلك لا توجد سجلات تشغيل كافية لإثبات نجاح أو فشل إرسال فعلي خلال هذه النافذة.
- لم تُجرَ أي تغييرات على قاعدة الإنتاج أو الأسرار أو سياسات الأمان في هذا الفحص. لم يتم الادعاء بنجاح إرسال SMS/WhatsApp أو البريد أو رد ذكاء اصطناعي حي.


## Live verification snapshot — 2026-12-19

This section supersedes older contradictory status statements where noted; it records only checks performed against the connected production project during this review.

- Supabase project `ldqyfoydrlktvzgcxiqn` returned 13 Edge Functions, all with status `ACTIVE`: `ai-gateway`, `ai-provider-status`, `test-ai-providers`, `send-phone-code`, `check-phone-code`, `owner-password-recovery-send`, `phone-account-sync`, `business-ai-assistant`, `activate-customer-trial`, `submit-payment-request`, `search-owner-prospects`, `research-owner-lead`, and `send-owner-growth-outreach`.
- Live database query confirms six active plan rows: Free Trial 48h ($0), Starter ($400), Professional ($500), Business ($600), Enterprise ($700), and Ultimate ($1,300). This resolves the older note that Ultimate was inactive; all six are currently active in the database.
- Current Supabase issue scan reports two Auth security warnings: leaked-password protection disabled and email OTP expiry longer than recommended. It also reports 17 authenticated-executable SECURITY DEFINER RPC warnings and two overlapping permissive policies on `public.bookings`. These require function-by-function authorization review; they were not blindly revoked because that could break legitimate owner/customer flows.
- Booking RLS policy inspection confirms the two overlapping policies are the organization-member `ALL` policy and owner-only SELECT/UPDATE policies, with an additional restrictive verified-session policy. No policy was changed in this review.
- Unified logs for the latest 24 hours contain Postgres and PgBouncer entries but no `function_edge_logs` source. Therefore there is no log evidence in this window proving successful AI-provider, SMS, WhatsApp, or email delivery.
- The connected Supabase actions available in this session do not expose project-secret management or Auth SMTP configuration. No provider credentials were generated, guessed, exposed, or overwritten. AI provider calls, Twilio delivery, and SMTP delivery remain unverified until valid provider credentials and a live authenticated test are available.
- No production database policies, customer records, or Edge Functions were modified in this snapshot. This is a verification record, not a claim that external message delivery is operational.


## Follow-up execution check — 2026-12-19 10:34 Asia/Amman

- Re-read the production Supabase project metadata: project `ldqyfoydrlktvzgcxiqn` is `ACTIVE_HEALTHY` in `eu-central-1`.
- Re-read the deployed `ai-provider-status` Edge Function source (ACTIVE, version 14). It requires an authenticated owner session and reports whether `AI_API_KEY` exists; this function does not expose secret values.
- Re-read the deployed `ai-gateway` source. It requires an authenticated user, an active registered AI system, quota reservation, and server-side `AI_API_KEY`; default model is `gemini-2.5-flash` and default OpenAI-compatible base URL is Google's Gemini endpoint. It returns a configuration error if the API key is absent and cannot produce a real model answer without a valid key.
- Rechecked GitHub Actions: latest Pages workflow run #636 (commit `ebf674b1a8e3e10ca1b3bee5715b5a0e571b6be2`) is `completed / success`. This verifies the repository deployment workflow, not third-party provider delivery or browser behavior.
- The available connected Supabase actions still provide no project-secret write/read action and no SMTP configuration action. Therefore no AI key, Tavily key, Twilio credentials, or SMTP credentials were created or changed. No credentials were fabricated and no production auth/security policies were weakened.
- No authenticated owner session or live provider credential was available in this check, so it would be unsafe and misleading to claim a successful AI response or WhatsApp/SMS/email delivery.

## 2026-12-19 execution update
- Removed the cancelled 40-video guide player and all 40-item navigation from `workspace.html`; verified that no video-player references remain in that customer page. The empty Storage bucket was not deleted.
- Updated the owner-only `test-ai-providers` Edge Function to report a provider-neutral `ai_provider` result instead of incorrectly labeling every configured OpenAI-compatible provider as Gemini. The test marker now uses the exact product name AHMAD GLOBAL AI. Deployed ACTIVE version 4 with JWT verification still enabled.
- `ai-gateway` remains ACTIVE version 31 and already supports provider configuration through server-side `AI_API_BASE_URL` and `AI_MODEL`, with the API key read only from `AI_API_KEY`. No secrets were read or changed, and no live provider response is claimed.
- The GitHub Pages deployment triggered by the workspace removal is still being checked; do not treat the UI change as live until the workflow succeeds.

- Updated `owner-growth.html` so the owner-side provider test reads the provider-neutral `ai_provider` result and no longer assumes Gemini; the page labels the check generically. Commit: `fadb8aa`.
- GitHub Actions run #641 for the latest owner-page change has passed checkout, JavaScript syntax checks, Pages configuration, and site artifact upload. At this checkpoint it is still waiting for Pages artifact indexing; final deployment is not yet confirmed.
- A fresh Supabase Security Advisor scan still reports 17 authenticated-executable SECURITY DEFINER functions and two Auth configuration warnings. The function source review shows many endpoints enforce their own admin, verified-session, ownership, or organization-membership checks; blanket revocation would risk breaking the app. These need targeted security testing rather than blind permission changes.

## Hotel sector package decision — 2026-12-19
- Approved and documented the hotel-sector package specification in `HOTEL_SECTOR_PACKAGES.md` (commit `a9cbb350f957162a8c662f25cde7619a54bb7509`).
- Hotel Basic: $400/month, 10 core systems.
- Hotel Premium: $700/month, comprehensive scope comprising the same 10 core systems plus 80 advanced capabilities (90 listed capabilities total).
- The specification covers the guest lifecycle, reception, reservations, rooms, restaurants, facilities, workforce, finance, procurement, sales/marketing, communications, quality, security, analytics, multi-property operations, and AI-agent orchestration.
- This is an approved target product specification only. It does not mean all 90 capabilities are implemented, integrated, or tested. External PMS/POS, booking channels, payments, telephony, WhatsApp, social, and accounting connections require customer authorization and end-to-end validation.
- This decision does not alter the existing general subscription tiers or database entitlements, and does not change the public pricing UI. Usage quotas and third-party cost limits must be defined before commercial activation.

## Package naming convention — 2026-12-19
- Standardize sector package names across AHMAD GLOBAL AI: the basic tier is named **[Sector] — الباقة العادية**; the comprehensive tier is named **[Sector] — الباقة المميزة الشاملة**.
- For hotels, the approved names are **باقة الفنادق العادية** ($400/month, 10 core systems) and **باقة الفنادق المميزة الشاملة** ($700/month, 90 listed capabilities).
- Apply the same Arabic naming convention to every sector's comprehensive package, while tailoring its systems and services to that sector.
- This is a naming/specification decision; customer-facing UI and database records have not been changed by this documentation update.


## 2026-12-19 — Unified sector package architecture
- Added `SECTOR_PACKAGE_CATALOG.md` (commit `5034de5ebd9cbd4a4fdd832134dc829d6326a4b6`) defining the binding two-package rule for every sector/service: `[sector] — الباقة العادية` and `[sector] — الباقة المميزة الشاملة`.
- Documented ordinary and comprehensive target scopes for companies/institutions, content creation, commerce/e-commerce, restaurants/cafes, retail, manufacturing, healthcare, education, real estate, logistics, and professional services/agencies. Hotel packages remain separately specified in `HOTEL_SECTOR_PACKAGES.md` with their approved sector prices ($400 and $700/month).
- Added cross-sector platform requirements for tenant isolation, AI manager/agent orchestration, workflow automation, knowledge, channels, integrations, usage metering, security, human approvals, and customer onboarding.
- Pricing for new sector packages remains undecided; general platform tiers and hotel sector pricing are not changed.
- **Scope/status:** documentation and product architecture only. No frontend package selector, customer-facing pricing, database entitlements, new agents, workflows, integrations, or deployment were changed or verified by this documentation commit. Every feature must be implemented, secured, and end-to-end tested before being sold as ready.


## 2026-12-19 — Customer AI assistant visibility
- Confirmed `workspace.html` already contains a customer-facing AI chat interface that sends authenticated requests to the Supabase `ai-gateway`, with system selection, streaming responses, voice dictation, and speech playback controls.
- Updated the customer workspace to add a prominent shortcut near the top that jumps to the AI assistant panel, and clarified the panel heading.
- This UI change does not prove that provider credentials, model configuration, subscription entitlements, or live AI responses are working. End-to-end testing with a real customer session remains required.


## 2026-12-19 — Customer AI assistant shortcut follow-up
- Replaced the in-page anchor with an explicit button that smoothly scrolls to the AI chat and focuses the message box.
- Updated the customer workspace JavaScript cache-busting version so browsers request the current script after deployment.
- GitHub Pages deployment and a signed-in customer end-to-end AI response are still separate checks; do not mark AI live until a customer test receives a provider response.


## 2026-12-19 — Central AI provider router rollout

- Deployed Supabase Edge Function `ai-provider-router` (version 2, ACTIVE). It is server-to-server only and checks the Supabase service-role bearer token; provider keys remain server-side.
- Central router supports the primary provider, the two configured fallback slots, and additional numbered provider slots `AI_PROVIDER_4_*` through `AI_PROVIDER_20_*` (API key, base URL, model). Additional slots are supported only when their own credentials and provider capacity are configured.
- Added weighted provider selection (primary weight 3, fallback 2 weight 2, fallback 3 weight 1 by default), then automatic sequential failover on HTTP, empty-response, or network failures. Up to five configured providers are attempted per request with a bounded timeout.
- Routed customer AI requests through the central router via `ai-gateway` version 40. Subscription checks, tenant isolation, usage recording, and encrypted conversation storage remain in the gateway. Client response is buffered before being returned as an SSE-compatible stream so provider failover can complete before the answer is sent.
- Routed the public website assistant through the same router via `public-ai-assistant` version 5.
- Routed owner prospect research and prospect-result analysis through the same router: `research-owner-lead` version 16 and `search-owner-prospects` version 16.
- Upgraded `test-ai-providers` to version 12. It checks the configuration completeness of provider slots and can make a small live request to each configured provider; the owner dashboard now displays per-provider status and missing secret names without exposing secret values.
- Front-end provider test UI commit: `33fb1edd1feef193ba6a817d8022dd40b3dc9fee`; GitHub Pages deploy workflow run 665 completed successfully; frontend validation run 68 completed successfully.
- Important verification limitation: Supabase deployment/bundling succeeded, but no authenticated owner live-provider test has yet been run from the dashboard. Provider secrets cannot be inspected by value from this tool. Do not mark any provider as healthy until the live test reports success.
- Existing plan-level AI request/token caps remain active in the database. These are separate from provider quotas and can still stop customer requests when reached; they were not removed because unlimited use can create uncapped third-party API costs.
- This rollout centralizes the AI model calls discovered in the deployed Edge Functions. It does not itself complete external operational integrations (hotel PMS, reservations, telephony, WhatsApp, payments, etc.), which require separate connected services and end-to-end tests.


## 2026-12-19 — Engine Fleet architecture adopted

The approved target architecture is an Engine Fleet, not a single monolithic AI engine. The target comprises twelve independently scalable domains: Orchestrator/Distribution, Conversation, Voice, Booking/Scheduling, Analytics/Reporting, Content/Design, Agents/Automation, Knowledge/RAG, Ingestion, Provider Router, Usage/Billing, and Observability/Self-Healing.

Current verified implementation status:
- Provider Router: deployed Supabase Edge Function v2. Supports primary + two legacy fallback slots + numbered provider slots 4–20 (20 provider slots total), weighted first selection, sequential fallback across up to five configured providers. Provider credentials and capacity are not verified merely by deployment.
- Conversation: existing customer `ai-gateway` v40 now delegates model calls to the router while retaining its existing authentication, tenant, subscription, and usage checks. Its current router adapter buffers the provider response before emitting an SSE-compatible response; true token-by-token streaming and measured first-token latency are not yet verified.
- Public assistant: `public-ai-assistant` v5 routes through the same provider router.
- Admin diagnostics: `test-ai-providers` v12 can test configured provider slots with small live calls when invoked by an authenticated owner.
- Orchestration, queues, per-engine workers, independent replica scaling, Redis/NATS, autoscaling, and bulkhead isolation: not implemented yet.
- Voice, Booking, Analytics workers, Content workers, Agents workers, Knowledge/RAG indexing, Ingestion workers, dedicated Usage/Billing service, and Observability/Self-Healing workers: not implemented as independent engines yet. Existing related UI/functions are not proof of complete engine implementations.
- No measured RPS, queue depth, p95/p99 latency, first-token latency, error rate, recovery time, 99.95% availability, or 10x load-test results are available. Do not claim these targets are met.
- Existing plan-level AI request/token limits remain in force. Removing or raising them requires an explicit pricing/cost policy; provider failover does not remove third-party quotas or charges.
- No per-engine monthly cost estimate is currently defensible because real workload, token distribution, call minutes, storage, concurrency, and provider prices have not been measured.
- Railway account inspection found two pre-existing projects pointing to a different repository (`Providing-services-to-the-entire-world`); their latest deployments are FAILED at BUILD_IMAGE, each with no successful running deployment. They are not a production Engine Fleet for AHMAD GLOBAL AI and were not modified.
- Deployment of a true worker fleet requires a runtime platform with independent services/replicas and a queue/cache layer. Provisioning such resources may incur charges; no paid infrastructure was created as part of this stage.

The Engine Fleet rollout must proceed engine-by-engine with isolated queues, health checks, metrics, load tests, chaos tests, runbooks, and owner controls. The target SLAs (99.95%, first token <2s, visible errors <0.1%, recovery <2m, 10x forecast load) are targets only until supported by measured production evidence.


## 2026-12-20 — ملف العميل والتخصيص المحلي للذكاء الاصطناعي
- أضيفت حقول الدولة والمدينة واللغة المفضلة إلى نموذج طلب الاشتراك العام، وأصبحت الدولة قائمة اختيار واسعة.
- أضيفت حقول المدينة واللغة المفضلة إلى نموذج طلب الدفع، مع حفظها في `payment_requests`.
- أضيفت أعمدة `city` و`preferred_language` و`industry` إلى `customers`، وعمود `city` إلى `organizations`.
- تم تحديث `approve_payment_request` ليحفظ بيانات الموقع واللغة والنشاط عند اعتماد الحوالة، ويسترجع مجال النشاط من أحدث طلب عام مطابق للبريد الإلكتروني.
- تم تحديث `ai-gateway` ونشر النسخة 41 لإضافة سياق الدولة والمدينة والنشاط واللغة إلى تعليمات الذكاء الاصطناعي للمؤسسة أو ملف العميل، مع تفضيل اللغة المختارة وعدم اختلاق قوانين أو أسعار أو معلومات محلية.
- تم تحديث لوحة المالك لعرض الدولة والمدينة واللغة والنشاط في الطلبات العامة وطلبات الدفع، وإدارة بيانات التخصيص في ملف العميل.
- تم نشر `submit-payment-request` بالنسخة 23.
- التحقق المنفذ: أعمدة قاعدة البيانات موجودة، وEdge Functions في حالة ACTIVE، وتعريف دالة اعتماد الدفع يحفظ بيانات التخصيص.
- لم يُنفّذ بعد اختبار دورة كاملة بحساب عميل حقيقي (طلب ← دفع ← اعتماد ← تسجيل دخول ← رد AI)؛ لذلك لا تعتبر هذه المرحلة اختبار قبول نهائياً أو إثباتاً بأن مزود AI لديه رصيد/فوترة صالحة.


## 2026-12-20 — Pre-customer acceptance verification (in progress)

- Production Supabase project ldqyfoydrlktvzgcxiqn is ACTIVE_HEALTHY; deployed Edge Functions are ACTIVE.
- Production row-count check at this checkpoint: customers=0, subscriptions=0, payment_requests=0, payments=0, public_subscription_requests=3. No real customer purchase/activation exists to use as an end-to-end proof.
- Found and corrected a checkout catalog mismatch: legacy paid plans at $500, $600, and $1,300 were active in public.plans, while the current approved public offer is only $400 and $700. Deactivated those three legacy paid plans; retained the internal 48-hour free-trial plan. The two active paid plans are now named الباقة العادية ($400) and الباقة الشاملة المميزة ($700).
- Updated checkout.js to exclude zero-price plans from the paid transfer form, so the internal free-trial plan is not presented as a paid checkout option. GitHub commit: 71801eee3f84a360ea84cca987b726efaba5da1.
- Corrected the public AI assistant's embedded pricing knowledge to the two currently offered packages; deployed public-ai-assistant version 6 (ACTIVE, JWT remains disabled as before; function performs its own public rate limiting).
- Verified by database query that exactly two active paid plans remain ($400 and $700); re-fetched checkout source and confirmed the zero-price exclusion; re-fetched the deployed public assistant and confirmed the corrected pricing text.
- GitHub Pages deployment workflow run #720 for the checkout change was still in progress at the time of this note; do not call the checkout UI live until that workflow completes successfully and the published URL is checked.
- The execution environment could not resolve the GitHub Pages hostname during direct HTTP checks (DNS resolution failure). This is an environment/network limitation, not proof that the public site itself is down.
- Still NOT end-to-end verified: customer sign-up/email verification, customer login/session, public payment request submission, owner approval of a payment, customer/subscription creation, subscription entitlement checks, and an authenticated customer AI response. The live AI provider test requires an authenticated owner session; provider secrets are not readable through the connected tools. No provider credentials were guessed or exposed.
- The public payment flow is manual bank/Orange Money transfer request + owner review, not an integrated automatic card/payment gateway. No actual money transfer or payout has been tested.
- Release gate: do not invite paying customers until the full synthetic QA path (signup -> login -> payment request -> owner approval -> subscription active -> customer login -> AI reply) passes, provider billing is confirmed, and owner/customer access isolation is tested.


## Owner PWA and security baseline — 2026-12-20

- Merged PR #2: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/2
- GitHub Pages deployment run 50618799346 completed successfully. Deployed site: https://aalazzam312-dot.github.io/ahmed-global-ai/
- Owner PWA manifest now uses the Arabic app name, RTL and portrait orientation, with dedicated maskable SVG icons. Service worker caches only static app-shell files, uses network-first, versions its cache per deployment, and never caches Supabase/API/customer data.
- Removed the owner app's forced LocalStorage session deletion on every page load. This enables Supabase refresh-token persistence but does not prove a 30-day Auth lifetime.
- Added offline/update notices, Arabic Android/iPhone installation guide, and mobile table cards.
- CI passed JavaScript, manifest/icon, and inline-script checks. Gitleaks passed on the PR branch; Dependabot is opening tested dependency PRs.
- Added Arabic security documentation and a proposed least-privilege migration. Its SQL was dry-run inside a transaction and rolled back; no production grants or schema were changed.
- Merged PR #8: https://github.com/aalazzam312-dot/ahmed-global-ai/pull/8. GitHub Pages deployment run 50619109224 completed successfully; subscriber/organization summary, filters, country flags, renewal dates, and paid totals are live.
- Outstanding: Auth leaked-password/MFA/session configuration, Cloudflare custom-domain edge, VAPID Push, device/session controls, active detection/lockdown, immutable backup/restore, staging penetration testing, and real Android/iPhone device verification. No payment or payout integration was started.


## Database security hardening — 2026-12-20

- Applied migration `restrict_internal_api_table_privileges`: 12 internal tables no longer grant direct SELECT/TRUNCATE to anon/authenticated; service_role retained. Post-apply SQL verification passed.
- Restricted `check_public_ai_rate_limit` SECURITY DEFINER RPC to service_role. Verified anon=false, authenticated=false, service_role=true. PR #9 merged.
- Made `audit_logs` append-only for API roles: INSERT/SELECT retained under RLS; UPDATE/DELETE/TRUNCATE revoked. Post-apply privilege test passed. PR #10 merged.
- Gitleaks and frontend validation passed for PR #10. No customer rows or audit rows were deleted.
- Owner UUID cross-check: app.js, public.is_admin(), and private.has_verified_auth_session() all use the same UUID; prior proposed mismatch fix was closed and not applied.


## Owner MFA and emergency lockdown — 2026-12-20

- Added owner TOTP MFA enrollment and login challenge UI. Database now requires AAL2 for owner access after a verified TOTP factor is enrolled. Owner currently has zero verified TOTP factors; activation still requires scanning the QR and confirming a code in the owner console.
- Applied migration `owner_mfa_and_emergency_lockdown`. Emergency lockdown is OFF by default. Verified 42 restrictive lockdown policies across RLS-enabled public tables and a storage.objects policy.
- Lockdown temporarily privatizes public Storage buckets, preserving the prior public-bucket list for restoration when lockdown is disabled. Current state remains OFF; customer-guide-videos remains public in normal operation.
- Deployed lockdown checks to Edge Functions `public-ai-assistant` (v8) and `submit-payment-request` (v24); both fail closed if lockdown status cannot be read.
- Added controls to revoke other owner sessions or all sessions. Per-device session enumeration/revocation is not available in the current Supabase Auth integration.
- Organization plan is Free. Leaked-password protection remains disabled and email OTP expiry remains above the recommended one-hour threshold; Auth project settings cannot be changed through the available management tools.
- No external backup or restore test was performed; backup/restore remains a release blocker. OWASP ZAP, tenant-isolation test with two real users, load testing, Cloudflare/WAF, Push, and real-device verification remain open.
- Evidence report: [SECURITY_MFA_LOCKDOWN_BACKUP_STATUS_AR.md](docs/security/SECURITY_MFA_LOCKDOWN_BACKUP_STATUS_AR.md).
- No payment gateway, payout, or money movement was started.


- Added idempotent lockdown transitions, fixed the security-log action constraint for MFA/lockdown events, and granted anon only the minimal schema/function access needed for RLS predicate evaluation.
- Rollback-only simulation passed for anon and a synthetic authenticated tenant: while lockdown was temporarily true, public plans/customer rows/storage objects were not visible; a repeated enable followed by disable restored the original public bucket state. The transaction was rolled back, leaving production lockdown OFF and no test data persisted.
- Latest PR #11 checks: JavaScript syntax passed; repository-history secret scans passed.


- Supabase documentation confirmed Leaked Password Protection is Pro+ only; the current organization is Free, so this control cannot be enabled without upgrading. Email OTP expiry is adjustable in Authentication → Providers → Email → Email OTP Expiration (set to ≤3600 seconds).
- Supabase Free does not include automatic daily database backups. A manual `supabase db dump` plus a separate Storage export is required; no CLI access token/database password was available to run those exports, and no restore test is claimed.


---

# Verified operational audit — 2026-12-21

- Supabase project `ldqyfoydrlktvzgcxiqn` is `ACTIVE_HEALTHY` on PostgreSQL 17.12.
- GitHub Pages deployment for commit `4dc8531c2f1dfac6f609f9a7b3daa3cee350e36c` and secret scanning both completed successfully.
- Active plans verified: Free Trial 48h USD 0 / 2 days; Ordinary USD 500 / 30 days; Comprehensive Premium USD 700 / 30 days. Active-row limits: Ordinary 100 requests / 100,000 tokens; Premium and trial 1,500 requests / 1,500,000 tokens.
- AI catalogue: 35 systems, 34 active. Storage buckets: `organization-documents` private; `customer-guide-videos` public. A direct `storage.objects` inventory returned no objects in either bucket at audit time; therefore the 40 requested customer-guide videos are not present in these buckets and are not uploaded/playback-tested.
- Production counts at audit time: customers 0, organizations 0, members 0, subscriptions 0, payments 0, payment requests 0, AI messages 0. No test customers or payment records were inserted.
- The 18 public SECURITY DEFINER functions flagged by the advisor all deny anon EXECUTE. Initial source scan found authentication/session and/or admin or organization-membership guards; this is not a full adversarial review. Do not revoke permissions indiscriminately because customer workspace and usage RPCs depend on authenticated access.
- Remaining security warnings: those 18 authenticated-executable SECURITY DEFINER functions require individual review; email OTP expiry exceeds one hour; leaked-password protection is disabled. No setting was changed.
- Edge Functions report ACTIVE, but this alone does not verify external credentials or successful AI/SMS delivery.
- Still unverified end-to-end: customer registration/login, email and phone verification, customer workspace and 48-hour trial creation, tenant isolation, real provider-backed AI, document upload/video playback, payment verification, and subscription renewal/expiry reminders.
- Launch status: NOT commercially ready until critical flows and provider integrations are tested. This checkpoint is an infrastructure audit, not launch certification.


# Customer workspace privacy hardening — 2026-12-21

- Applied Supabase migration `enforce_private_customer_workspaces_no_platform_owner_read`: removed the platform-owner SELECT shortcut from organizations, removed owner read/update shortcuts from bookings and customer_requests, and changed AI conversation history to creator-only reads (no support-grant bypass).
- Verified the resulting policies: organization rows require the authenticated workspace owner or organization membership; bookings require organization membership; customer requests require organization membership; AI conversations require the authenticated creator. The existing restrictive emergency-lockdown and verified-session policies remain in place.
- Verified the private `organization-documents` Storage bucket is not public; its object policies require membership in the organization UUID folder. Customer guide videos remain a separate public bucket.
- Applied migration `sync_plan_limits_to_plan_entitlements` and verified all plan_limits rows now match each plan's token limit and included system IDs. Active plan entitlements: 48-hour trial 31 systems / 1,500 requests / 1,500,000 tokens; Ordinary $500/month 7 systems / 100 requests / 100,000 tokens; Comprehensive Premium $700/month 31 systems / 1,500 requests / 1,500,000 tokens.
- Workspace creation RPC remains authentication + verified-session gated, rejects the platform admin account, creates a unique organization ID and customer_admin membership, starts a 48-hour trial, and rejects a second trial for the same user. No customer/workspace test rows were created.
- These are database-policy and entitlement checks, not a two-real-customer adversarial browser test. Do not claim tenant-isolation acceptance testing or full launch readiness until two authorized customer sessions are tested.
- Important unresolved platform security finding: Supabase reports RLS disabled on `private.engine_worker_auth` and `private.platform_security_state`. Do not expose or auto-enable these tables without carefully designed service-role-only policies. The advisor remediation SQL is:
  `ALTER TABLE private.engine_worker_auth ENABLE ROW LEVEL SECURITY;`
  `ALTER TABLE private.platform_security_state ENABLE ROW LEVEL SECURITY;`
  This was not applied because enabling RLS without appropriate policies could break internal worker/lockdown operations.
- Full zero-knowledge privacy is not yet established: the platform database/project administrator can technically access backend infrastructure. The application-level owner account is excluded from customer workspace reads, but a true guarantee against the infrastructure owner requires customer-held encryption keys/client-side encryption and a separately designed AI processing model.
- Security advisor still reports 18 authenticated-executable SECURITY DEFINER functions, leaked-password protection disabled, and email OTP expiry above one hour. These require individual review/configuration; no blanket revokes or auth weakening were applied.
- Production customer/workspace counts remain unchanged; no fabricated customers, subscriptions, or payments were created.


## Reversal requested — 2026-12-22
- User explicitly requested removing privacy-hardening step 4 and restoring platform-owner read visibility.
- Applied Supabase migration `restore_platform_owner_read_access_step_four`: restored platform-admin SELECT access for organizations, bookings, customer requests, and AI conversation records. This reverses step 4 only; plan entitlements and other workspace changes remain.
- This means the platform admin can again read those customer records. Do not describe customer spaces as inaccessible to the platform owner.


## Security review — 2026-12-22
- Fixed the AI usage settlement trust boundary: `finish_ai_request_secure` now rejects anon/authenticated callers and grants execution only to `service_role`.
- Updated `ai-gateway` to finalize usage records with a server-side service-role Supabase client; user-scoped calls remain on the authenticated client.
- Deployed `ai-gateway` version 42. Database privilege check confirmed: anon=false, authenticated=false, service_role=true.
- Remaining SECURITY DEFINER findings are being reviewed individually; no blanket privilege revokes were applied.


# Verified checkpoint — 2026-12-24 (wallet foundation and 24-hour trial)

- The production Supabase project `ldqyfoydrlktvzgcxiqn` is ACTIVE_HEALTHY (PostgreSQL 17.12). The active plans were re-read directly: Free Trial 24h USD 0 / 1 day; Ordinary USD 500 / 30 days; Comprehensive Premium USD 700 / 30 days. Older paid tiers remain inactive.
- GitHub main commit `11e0875ad4a69aa18a230a1897d8a602ba2d89d9` includes the owner platform-wallet dashboard. GitHub Actions for this commit completed successfully: Pages deployment run `51543967532`, frontend validation `51543967584`, and secret scanning `51543967602`.
- The central payment foundation is present in the database: private checkout, webhook-event, and wallet-ledger tables plus an owner wallet summary RPC. Current checkout, webhook, and ledger tables contain zero rows. This is infrastructure only; no payment provider credentials, live checkout, webhook verification, payout, or real balance is configured or demonstrated.
- Supabase warning scan (2026-12-24) reports: leaked-password protection disabled (Free plan limitation noted in prior checkpoint); two authenticated-executable SECURITY DEFINER functions (`create_customer_workspace_with_trial` and `owner_platform_wallet_summary`); and duplicate permissive UPDATE policies on `public.bookings`. These functions are intentionally security-sensitive and require individual source/ACL/policy review before any permission change; no blanket revokes were applied.
- Deployed Edge Functions report ACTIVE, but that status does not prove external providers work. AI provider configuration and successful live provider-backed customer response remain unverified; SMS/WhatsApp and real OTP delivery remain unverified.
- Production customer/business/payment counts remain zero for customers, organizations, members, subscriptions, payments, payment requests, customer requests, and AI messages at the last recorded audit. Do not create fake activity or report revenue.
- Commercial launch remains NOT CERTIFIED. Continue safe source review, UI/route validation, documentation alignment, and non-destructive checks. Do not enable real money movement until PayTabs (or another provider) approves the merchant/KYC model and credentials/webhooks are configured and tested.


# Latest verified checkpoint — 2026-12-25 (production source and database audit)

- Supabase project is reachable and PostgreSQL queries succeeded.
- Active plans in production: Free Trial 24h (USD 0, duration_days 1), ordinary USD 500/month, comprehensive premium USD 700/month. Older 48-hour trial references are stale; the active plan and owner trial activation function both specify 24 hours.
- Active Edge Function versions: ai-provider-router v5; ai-provider-status v21; test-ai-providers v13; public-ai-assistant v10; ai-gateway v42; search-owner-prospects v16; send-owner-growth-outreach v8; activate-customer-trial v17.
- The AI router source references AI_API_KEY and defaults to the Gemini OpenAI-compatible endpoint with gemini-2.5-flash. This does not verify the secret exists or is valid. No live provider response or fallback test was demonstrated; public AI is not certified operational.
- Lead search requires TAVILY_API_KEY. Outreach email requires RESEND_API_KEY and RESEND_FROM_EMAIL, plus a verified sender domain. These external integrations were not tested.
- Aggregate counts at audit time: customers 0; customer_requests 0; subscriptions 0; payments 0; payment_requests 0; owner_growth_leads 0; owner_growth_search_runs 0; ai_messages 0; ai_usage 3; profiles 3. No fake customers, leads, or payment records were created.
- Logs query for AI/provider/customer/prospect events during 2026-12-24 08:30 UTC through 2026-12-25 08:30 UTC returned no matching events; this is not proof that no requests occurred outside that log filter/window.
- No OTP delivery, customer onboarding, tenant isolation, payment gateway, recurring billing, or payout end-to-end test was performed. Commercial launch remains NOT CERTIFIED.
- No secrets were read or changed. No provider credential was created. Only documentation files (README.md, STATUS.md, PROJECT_STATUS.md) were updated in this audit; no application or Edge Function source was changed. Deployed Edge Function changes may be ahead of repository source and require synchronization.
