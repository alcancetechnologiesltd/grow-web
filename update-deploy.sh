#!/usr/bin/env bash
set -euo pipefail

# Simple update script using `git pull`
# Usage: ./update-simple.sh [branch]
# Example: ./update-simple.sh main

# Load config (tries local ./config.env first)
if [ -f ./config.env ]; then
  # shellcheck disable=SC1090
  source ./config.env
else
  echo "❌ ./config.env not found. Please create it (see sample in repo)."
  exit 1
fi

# Defaults (can be overridden in config.env)
APP_NAME="${APP_NAME:-grow-alcance}"
APP_PATH="${APP_PATH:-/home/solarhash/web/learn-web}"
APP_PORT="${APP_PORT:-3002}"
NODE_ENV="${NODE_ENV:-production}"
BRANCH="${1:-main}"

PM2_CMD="${PM2_CMD:-pm2}"
HEALTH_PATH="${HEALTH_PATH:-/}"        # path to check on localhost (e.g. /api/health)
HEALTH_ATTEMPTS="${HEALTH_ATTEMPTS:-5}"
HEALTH_DELAY="${HEALTH_DELAY:-2}"      # seconds between attempts

echo "🔄 Updating $APP_NAME from branch $BRANCH"
cd "$APP_PATH" || { echo "❌ Cannot cd to $APP_PATH"; exit 1; }

# Ensure it's a git repo
if [ ! -d ".git" ]; then
  echo "❌ Not a git repository at $APP_PATH"
  exit 1
fi

# Record current commit (for possible rollback)
PREV_COMMIT=$(git rev-parse --short HEAD)
echo "📌 Current commit: $PREV_COMMIT"

# Ensure clean working tree (optional - simple warning)
if [ -n "$(git status --porcelain)" ]; then
  echo "⚠️  Working tree not clean. Changes may be overwritten by git pull."
fi

# Pull latest
echo "⬇️  Pulling changes..."
git fetch
git pull

# Install deps
echo "📦 Installing dependencies (npm ci --omit=dev)..."
npm install

# Build
echo "🏗️  Building app (NODE_ENV=$NODE_ENV)..."
export NODE_ENV="$NODE_ENV"
if ! npm run build; then
  echo "❌ Build failed. Rolling back to $PREV_COMMIT"
  git reset --hard "$PREV_COMMIT"
  # try to ensure PM2 is running previous version
  if $PM2_CMD describe "$APP_NAME" &>/dev/null; then
    $PM2_CMD restart "$APP_NAME" || true
  else
    $PM2_CMD start "npm -- start -- -p $APP_PORT" --name "$APP_NAME"
  fi
  exit 1
fi
echo "✅ Build success."

# Restart or start via PM2
if $PM2_CMD describe "$APP_NAME" &>/dev/null; then
  echo "🔁 Restarting PM2 process $APP_NAME..."
  $PM2_CMD restart "$APP_NAME"
else
  echo "▶️  PM2 process $APP_NAME not found — starting it..."
  $PM2_CMD start "npm -- start -- -p $APP_PORT" --name "$APP_NAME"
fi

# Save PM2 list
$PM2_CMD save

# Simple health check against local port
URL="http://127.0.0.1:${APP_PORT}${HEALTH_PATH}"
echo "🔎 Health checking $URL ..."
n=0
until [ "$n" -ge "$HEALTH_ATTEMPTS" ]
do
  if curl -sfI "$URL" >/dev/null 2>&1; then
    echo "✅ App responded locally (attempt $((n+1)))."
    break
  fi
  n=$((n+1))
  echo "…not yet (attempt $n). sleeping ${HEALTH_DELAY}s"
  sleep "$HEALTH_DELAY"
done

if [ "$n" -ge "$HEALTH_ATTEMPTS" ]; then
  echo "❌ Health check failed after $HEALTH_ATTEMPTS attempts. Rolling back to $PREV_COMMIT"
  git reset --hard "$PREV_COMMIT"
  # rebuild previous commit (best-effort)
  npm ci --omit=dev || true
  npm run build || true
  if $PM2_CMD describe "$APP_NAME" &>/dev/null; then
    $PM2_CMD restart "$APP_NAME" || true
  else
    $PM2_CMD start "npm -- start -- -p $APP_PORT" --name "$APP_NAME"
  fi
  $PM2_CMD save
  exit 1
fi

echo "🎉 Update completed successfully. Now running commit: $(git rev-parse --short HEAD)"
exit 0
