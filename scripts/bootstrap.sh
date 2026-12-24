#!/usr/bin/env bash
set -Eeuo pipefail

# Safe, repeatable readiness check for AHMAD GLOBAL AI.
# This script never prints secret values and never creates fake provider keys.
ROOT="$(cd "$(dirname "${BASH_SOURCE[0]}")/.." && pwd)"
cd "$ROOT"
PROJECT_REF="${SUPABASE_PROJECT_REF:-ldqyfoydrlktvzgcxiqn}"
REPO="${GITHUB_REPOSITORY:-aalazzam312-dot/ahmed-global-ai}"
DEPLOY_AI=false
for arg in "$@"; do
  case "$arg" in
    --deploy-ai) DEPLOY_AI=true ;;
    -h|--help) echo "Usage: scripts/bootstrap.sh [--deploy-ai]"; exit 0 ;;
    *) echo "Unknown option: $arg" >&2; exit 2 ;;
  esac
done

PASS=0; WARN=0; FAIL=0
ok(){ printf 'PASS  %s\n' "$1"; PASS=$((PASS+1)); }
warn(){ printf 'WAIT  %s\n' "$1"; WARN=$((WARN+1)); }
fail(){ printf 'FAIL  %s\n' "$1"; FAIL=$((FAIL+1)); }

for cmd in supabase gh gitleaks; do
  if command -v "$cmd" >/dev/null 2>&1; then ok "$cmd installed"; else fail "$cmd missing"; fi
done

if command -v gh >/dev/null 2>&1; then
  if gh auth status >/dev/null 2>&1; then ok "GitHub CLI authenticated";
  else warn "GitHub CLI is not authenticated; no GitHub secrets were changed"; fi
fi

if command -v supabase >/dev/null 2>&1; then
  if supabase projects list >/dev/null 2>&1; then ok "Supabase CLI authenticated";
  else warn "Supabase CLI is not authenticated; no Supabase secrets were changed"; fi

  if supabase secrets list --project-ref "$PROJECT_REF" > /tmp/ahmad-ai-secrets-list.txt 2>/dev/null; then
    ok "Supabase secret store reachable (values not requested)";
    has_secret(){
      awk -F'|' -v key="$1" '{gsub(/[[:space:]]/,"",$1); if($1==key) found=1} END{exit !found}' /tmp/ahmad-ai-secrets-list.txt
    }
    for key in AI_API_KEY AI_API_BASE_URL AI_MODEL AI_FALLBACK_2_API_KEY AI_FALLBACK_2_BASE_URL AI_FALLBACK_2_MODEL; do
      if has_secret "$key"; then ok "secret slot present: $key"; else warn "secret slot missing: $key"; fi
    done
    rm -f /tmp/ahmad-ai-secrets-list.txt
  else
    warn "Cannot list Supabase secret names; check project access and CLI authentication"
  fi
fi

if command -v gh >/dev/null 2>&1 && gh auth status >/dev/null 2>&1; then
  if gh secret list --repo "$REPO" >/dev/null 2>&1; then ok "GitHub Actions secret inventory reachable";
  else warn "GitHub Actions secrets are not readable with this token"; fi
fi

if command -v gitleaks >/dev/null 2>&1; then
  if gitleaks git --redact --exit-code 1 . >/dev/null 2>&1; then ok "Gitleaks full-history scan passed";
  else fail "Gitleaks detected a possible secret or scan error; inspect locally (redacted output only)"; fi
fi

if [ "$DEPLOY_AI" = true ]; then
  warn "Production deployment is intentionally blocked by this bootstrap script until two provider credentials are independently verified and a reviewed deployment procedure is approved."
fi

printf '\nSummary: %s passed, %s waiting, %s failed\n' "$PASS" "$WARN" "$FAIL"
[ "$FAIL" -eq 0 ] || exit 1
