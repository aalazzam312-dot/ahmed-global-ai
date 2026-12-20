# Owner email/password access repair — 2026-12-20

## Finding

The owner identity in `app.js` / `public.is_admin()` is:

`c1df177f-aef9-46a6-86df-d7ba4f523964`

The deployed definition of `private.has_verified_auth_session()` instead compared against:

`c1df177f-aef9-46a6-86df-c7ba4f523964`

The differing character is the UUID segment `d7` versus `c7`. This makes the intended owner bypass return false. Since `public.is_admin()` calls this helper, owner-only RPCs and policies depending on `is_admin()` can reject the real owner even after successful email/password authentication. This is a concrete authorization mismatch, not a password problem.

## Change prepared

Migration `20261220130000_fix_owner_verified_session_uuid.sql` corrects the helper to the exact owner UUID already configured in the frontend and keeps verified-session checks for other users.

No frontend credentials, passwords, API keys, or owner data are changed.

## Verification required before production

Run after a verified backup is available:

1. Apply this migration to a staging database first.
2. Confirm `pg_get_functiondef('private.has_verified_auth_session()'::regprocedure)` contains the correct UUID and does not contain the incorrect UUID.
3. With a JWT for the owner account, verify `private.has_verified_auth_session()` and `public.is_admin()` both return true.
4. With an ordinary authenticated customer JWT, verify `public.is_admin()` returns false.
5. Exercise the owner dashboard read set and `owner_ai_usage_summary`; confirm no authorization errors.
6. Confirm a non-owner cannot read or mutate owner-only data.
7. Only then schedule production application with a rollback plan.

## Scope and limitations

This branch does not alter production. No production backup/restore evidence or isolated staging environment was available at preparation time. The migration must not be applied to production until a restorable backup is confirmed. A successful database predicate test is not a substitute for a real browser sign-in and dashboard smoke test.
