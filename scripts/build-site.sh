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
rsync -a \
  --exclude='.git' \
  --exclude='_site' \
  --exclude='AdminPortal' \
  --exclude='.github' \
  --exclude='.cursor' \
  --exclude='node_modules' \
  --exclude='BonfireAdminPortal' \
  --exclude='scripts' \
  . _site/

mkdir -p _site/AdminPortal
rsync -a AdminPortal/out/ _site/AdminPortal/

echo "==> Done. Preview: _site/AdminPortal/start/index.html"
