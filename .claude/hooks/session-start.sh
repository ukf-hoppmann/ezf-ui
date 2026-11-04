#!/bin/bash
# SessionStart hook for cloud sessions: bring the branch up to date, install npm dependencies.
set -euo pipefail

if [ "${CLAUDE_CODE_REMOTE:-}" != "true" ]; then
  exit 0
fi

cd "${CLAUDE_PROJECT_DIR:-.}"

# 1. The container's checkout can be older than the remote: fast-forward only.
#    A failure here (no network, dirty tree, diverged branch) must not stop the session.
branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || true)"
if [ -n "$branch" ] && [ "$branch" != "HEAD" ]; then
  if git fetch origin "$branch" 2>/dev/null; then
    if git merge --ff-only "origin/$branch" >/dev/null 2>&1; then
      echo "Branch '$branch' is up to date with origin ($(git rev-parse --short HEAD))."
    else
      echo "WARNING: branch '$branch' could not be fast-forwarded to origin/$branch (local changes or diverged). Check 'git status'."
    fi
  else
    echo "WARNING: 'git fetch origin $branch' failed; the checkout may be outdated."
  fi
fi

# 2. Install dependencies only if a deciding file changed since the last successful install.
hashes=node_modules/.session-start.sha256
if ! sha256sum --check --status "$hashes" 2>/dev/null; then
  rm -f "$hashes"
  npm install --no-audit --no-fund
  sha256sum .claude/hooks/session-start.sh package.json package-lock.json 2>/dev/null > "$hashes" || rm -f "$hashes"
fi
