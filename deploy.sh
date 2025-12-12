#!/usr/bin/env bash
set -euo pipefail

# ------------------------
# deploy.sh - single-domain (no www)
# ------------------------

# Load configuration
if [ -f ./config.env ]; then
  # shellcheck disable=SC1090
  source ./config.env
else
  echo "❌ config.env not found!"
  exit 1
fi

# Basic validation
if [ -z "${DOMAIN:-}" ]; then
  echo "❌ DOMAIN is not set in config.env. Aborting."
  exit 1
fi

if [ -z "${APP_PATH:-}" ]; then
  echo "❌ APP_PATH is not set in config.env. Aborting."
  exit 1
fi

APP_NAME="${APP_NAME:-grow-alcance}"
APP_PORT="${APP_PORT:-3002}"
EMAIL="${EMAIL:-admin@$DOMAIN}"

echo "🚀 Starting deployment for $APP_NAME ($DOMAIN)"


# Build app
cd "$APP_PATH" || { echo "❌ APP_PATH ($APP_PATH) not found"; exit 1; }
echo "📦 Installing dependencies..."
pnpm install
echo "🏗️  Building Next.js app..."


# Start or restart PM2 process
echo "🔁 Starting app with PM2..."
pm2 delete "$APP_NAME" 2>/dev/null || true
pm2 start "ppnpm -- start -- -p $APP_PORT" --name "$APP_NAME"
pm2 save
pm2 startup systemd -u "$USER" --hp "$HOME" || true


echo "✅ Deployment finished. Visit: https://$DOMAIN"
