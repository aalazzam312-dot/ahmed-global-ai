#!/usr/bin/env bash
set -Eeuo pipefail

# Installs a provider-generated replacement key into Supabase without echoing it.
# This does NOT create/rotate a key at the provider; do that only through its official account/API.
PROJECT_REF="${SUPABASE_PROJECT_REF:-ldqyfoydrlktvzgcxiqn}"
case "${1:-}" in
  primary) KEY_NAME="AI_API_KEY" ;;
  fallback2) KEY_NAME="AI_FALLBACK_2_API_KEY" ;;
  fallback3) KEY_NAME="AI_FALLBACK_3_API_KEY" ;;
  *) echo "Usage: scripts/rotate-ai-secrets.sh primary|fallback2|fallback3" >&2; exit 2 ;;
esac

command -v supabase >/dev/null 2>&1 || { echo "Supabase CLI is required."; exit 1; }
supabase projects list >/dev/null 2>&1 || { echo "Authenticate Supabase CLI first."; exit 1; }
read -r -s -p "Paste the NEW provider-generated key for $KEY_NAME (input hidden): " NEW_KEY
printf '\n'
[ -n "$NEW_KEY" ] || { echo "Empty key; nothing changed."; exit 1; }
if supabase secrets set "$KEY_NAME=$NEW_KEY" --project-ref "$PROJECT_REF"; then
  unset NEW_KEY
  printf '%s rotated in Supabase secret store. Key value was not printed.\n' "$KEY_NAME"
else
  unset NEW_KEY
  echo "Secret update failed; existing configuration was not confirmed changed." >&2
  exit 1
fi
