#!/usr/bin/env bash
set -euo pipefail

# Move to repository root (script assumed to live in project root)
cd "$(dirname "$0")" || exit 1

# Pull latest changes (optional; remove if deploy is handled externally)
git pull origin main || true

# Install dependencies (use lockfile when possible)
pnpm install --frozen-lockfile || pnpm install

# Update baseline browser mapping data (resolves Next.js warning)
# Uses pnpm since this repo has a pnpm lockfile
pnpm add -D baseline-browser-mapping@latest || true

# Build the project
pnpm build

# Restart the PM2 process
pm2 stop grow-alcance || true
pm2 delete grow-alcance || true
pm2 start pnpm --name "grow-alcance" -- start
pm2 save