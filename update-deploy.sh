#!/usr/bin/env bash
set -euo pipefail

# Move to repository root (script assumed to live in project root)
cd "$(dirname "$0")" || exit 1

# Pull latest changes (optional; remove if deploy is handled externally)
git pull origin main || true

#Build
pnpm build

# Install dependencies (use lockfile when possible)
pnpm install --frozen-lockfile || pnpm install



# Restart the PM2 process
pm2 stop grow-web || true
pm2 delete grow-web || true
pm2 start pnpm --name "grow-web" -- start
pm2 save