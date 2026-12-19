# AHMAD GLOBAL AI — execution audit

Date: 2026-12-19 (Asia/Amman)

## Confirmed in this check

- GitHub Actions Pages workflow run #641 (`50484891808`) completed successfully. Its deploy job passed checkout, JavaScript syntax checks (`node --check app.js` and `node --check workspace.js`), Pages configuration, artifact upload, Pages artifact indexing, and the final Deploy step.
- Supabase project `ldqyfoydrlktvzgcxiqn` reports `ACTIVE_HEALTHY` in `eu-central-1`.
- Supabase lists 13 Edge Functions, all `ACTIVE`. `test-ai-providers` is version 4 with JWT verification enabled; `ai-gateway` is version 31 with JWT verification enabled.
- The cancelled 40-video customer guide remains out of scope; no video upload work is required.

## Security review findings

- A fresh Security Advisor scan reports 17 SECURITY DEFINER functions executable by `authenticated`, six RLS-enabled tables with no policies, and two Auth configuration warnings (leaked-password protection disabled; email OTP expiry above the recommended threshold).
- Reviewed the 17 flagged function definitions and their grants. All 17 deny `anon` execution. The reviewed functions set an empty `search_path`; their bodies generally enforce authentication, verified-session, admin, ownership, or organization-membership checks appropriate to their operation. These are app RPC endpoints, so blanket revocation of `authenticated` execution would break legitimate product flows. The warnings remain open pending live adversarial API tests and function-by-function review of the remaining bodies/dependencies.
- The six RLS-enabled tables without policies are internal audit/OTP/rate-limit/throttle tables (`auth_audit_events`, `phone_otp_ip_throttle`, `phone_otp_pending`, `phone_otp_throttle`, `public_request_rate_limits`, `public_subscription_request_throttle`). They appear intentionally inaccessible through ordinary table policies; do not add broad policies merely to silence the linter. Confirm that trusted server-side functions/service-role paths are the only required access paths.
- Auth settings cannot be changed through the connected actions available in this session. No settings or production grants were changed in this audit.

## Still not proven operational

- No successful live AI-provider response; `AI_API_KEY` validity/configuration is not verified.
- No end-to-end SMTP/email, Twilio SMS/WhatsApp delivery, live owner/customer browser journey, real payment gateway, payout, or external booking/CRM action was tested.
- No genuine customer, organization, or paid subscription was evidenced in the latest known database snapshot; previous snapshot had zero in each category and three owner test requests.
- Commercial launch is therefore not certified. A successful static-site deployment does not prove external integrations or customer journeys work.

## Owner/provider actions that cannot be completed with the connected tools

1. Add and validate provider secrets in Supabase (AI and Twilio) without sharing secret values in chat.
2. Configure a verified SMTP sender and confirm actual delivery.
3. Enable Supabase leaked-password protection and set a shorter email OTP lifetime in Auth settings.
4. Complete payment-provider KYC, test checkout/webhooks, and configure legitimate payout details.
5. Sign in through the real owner/customer browser flows and complete live acceptance tests.
6. Obtain legal review and approve the terms/privacy/refund policies for the operating entity and target markets.

No production customer data was fabricated, no secrets were exposed, and no authentication or authorization checks were weakened.