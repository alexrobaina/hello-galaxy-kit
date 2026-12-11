#!/usr/bin/env bash
# Blocks anything that looks like project or personal data from entering the kit.
# Usage: scripts/sanitize-check.sh [path ...]   (default: the whole repo)
# Exit 0 = clean, 1 = findings (printed), 2 = missing tool.
set -uo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"
TARGETS=("$@")
[ ${#TARGETS[@]} -eq 0 ] && TARGETS=(.)
TERMS_FILE="${HG_KIT_PRIVATE_TERMS:-$HOME/.config/hello-galaxy-kit/private-terms.txt}"
EXCLUDES=(--exclude-dir=.git --exclude-dir=node_modules --exclude=sanitize-check.sh --exclude=LICENSE --exclude=LICENSE.txt)
fail=0

section() { printf '\n== %s\n' "$1"; }

section "gitleaks"
if command -v gitleaks >/dev/null 2>&1; then
  for t in "${TARGETS[@]}"; do
    gitleaks dir "$t" --no-banner --redact -l warn || fail=1
  done
else
  echo "gitleaks not installed (brew install gitleaks)"; exit 2
fi

section "emails (only @example.com allowed)"
hits=$(grep -rEnI "${EXCLUDES[@]}" '[A-Za-z0-9._%+-]+@[A-Za-z0-9-]+\.[A-Za-z.]{2,}' "${TARGETS[@]}" \
  | grep -vE '@example\.(com|org)|@[0-9]|@(latest|next|types|anthropic-ai)/' || true)
[ -n "$hits" ] && { echo "$hits"; fail=1; }

section "IPv4 (only 127.0.0.1 / 0.0.0.0 allowed)"
hits=$(grep -rEnoI "${EXCLUDES[@]}" '\b([0-9]{1,3}\.){3}[0-9]{1,3}\b' "${TARGETS[@]}" \
  | grep -vE ':(127\.0\.0\.1|0\.0\.0\.0)$' || true)
[ -n "$hits" ] && { echo "$hits"; fail=1; }

section "database ids (cuid) and absolute user paths"
hits=$(grep -rEnI "${EXCLUDES[@]}" '\bc[a-z0-9]{24}\b|/Users/[A-Za-z]|/home/[a-z]' "${TARGETS[@]}" || true)
[ -n "$hits" ] && { echo "$hits"; fail=1; }

section "private terms ($TERMS_FILE)"
if [ -f "$TERMS_FILE" ]; then
  while IFS= read -r term; do
    [[ -z "$term" || "$term" == \#* ]] && continue
    hits=$(grep -rnIiF "${EXCLUDES[@]}" -- "$term" "${TARGETS[@]}" || true)
    [ -n "$hits" ] && { echo "-- term: $term"; echo "$hits"; fail=1; }
  done < "$TERMS_FILE"
else
  echo "WARNING: no private terms file; client names are not being checked"
fi

echo
if [ $fail -eq 0 ]; then echo "sanitize-check: clean"; else echo "sanitize-check: FINDINGS above — rewrite them before committing"; fi
exit $fail
