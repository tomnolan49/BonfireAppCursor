#!/usr/bin/env bash
# Build AdminPortal (Next static export) and assemble Mobile + Marketing + Admin for Vercel/Pages.
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/.." && pwd)"
cd "$ROOT"

# On Vercel the site is at the domain root, so admin lives under /AdminPortal.
# Override for GitHub Pages: NEXT_PUBLIC_BASE_PATH=/BonfireAppCursor/AdminPortal
BASE_PATH="${NEXT_PUBLIC_BASE_PATH:-/AdminPortal}"

echo "==> Building AdminPortal (NEXT_PUBLIC_BASE_PATH=${BASE_PATH})"
cd AdminPortal
if [[ -f package-lock.json ]]; then
  npm ci
else
  npm install
fi
NEXT_PUBLIC_BASE_PATH="$BASE_PATH" npm run build
cd "$ROOT"

echo "==> Assembling _site/"
rm -rf _site
mkdir -p _site

# Prefer rsync when available; fall back to cp (Vercel builders lack rsync).
copy_tree() {
  local src="$1"
  local dest="$2"
  mkdir -p "$dest"
  if command -v rsync >/dev/null 2>&1; then
    rsync -a "$src" "$dest"
  else
    cp -R "$src" "$dest"
  fi
}

# Static hub + marketing + mobile (exclude admin source; we inject the export below).
for item in index.html MobileApp MarketingSite BONFIRE-DESIGN-SYSTEM-EXPORT.md DATA_SCHEMA.md; do
  if [[ -e "$item" ]]; then
    copy_tree "$item" "_site/"
  fi
done

# Flatten accidental nesting from cp -R of directories into _site/
# (cp -R MobileApp _site/ → _site/MobileApp — correct)

mkdir -p _site/AdminPortal
if command -v rsync >/dev/null 2>&1; then
  rsync -a AdminPortal/out/ _site/AdminPortal/
else
  cp -R AdminPortal/out/. _site/AdminPortal/
fi

echo "==> Done. Preview: _site/AdminPortal/start/index.html"
