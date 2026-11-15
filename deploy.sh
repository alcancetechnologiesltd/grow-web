#!/usr/bin/env bash
set -euo pipefail

APP_NAME="${APP_NAME:-grow-web}"
APP_PORT="${APP_PORT:-3002}"
DEPLOY_PATH="${DEPLOY_PATH:-$(cd "$(dirname "$0")" && pwd)}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-main}"
BUILD_ARTIFACT="${BUILD_ARTIFACT:-}"
ENV_FILE="${ENV_FILE:-}"

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  cat <<EOF
Usage: ./deploy.sh

Server-side deploy script. Pulls the repo, installs the uploaded .next build
(plus the generated PWA service worker), runs pnpm install, and restarts the app
with PM2. pnpm build is NOT run here; the build must be uploaded first
(pnpm run deploy from your local machine does this).

Environment:
  APP_NAME        PM2 app name. Default: grow-web
  APP_PORT        Port used by pnpm start. Default: 3002
  DEPLOY_PATH     Server repo path. Default: directory containing deploy.sh
  DEPLOY_BRANCH   Branch to fetch/check out. Default: main
  BUILD_ARTIFACT  Optional tar.gz containing local .next build output
  ENV_FILE        Optional uploaded env file to copy to .env.local
EOF
  exit 0
fi

cd "$DEPLOY_PATH"

# Non-interactive SSH sessions often have a minimal PATH (no nvm, no pnpm).
# Source the usual profile files so node/pnpm/pm2 installed via nvm are found.
load_runtime_path() {
  local had_nounset=0
  if [[ $- == *u* ]]; then
    had_nounset=1
    set +u
  fi

  for profile in "$HOME/.bashrc" "$HOME/.bash_profile" "$HOME/.profile" "$HOME/.nvm/nvm.sh"; do
    if [[ -f "$profile" ]]; then
      # shellcheck disable=SC1090
      source "$profile" >/dev/null 2>&1 || true
    fi
  done

  if [[ "$had_nounset" == "1" ]]; then
    set -u
  fi

  if ! command -v pnpm >/dev/null 2>&1 && command -v corepack >/dev/null 2>&1; then
    corepack enable >/dev/null 2>&1 || true
  fi
}

load_runtime_path

if ! command -v pnpm >/dev/null 2>&1; then
  echo "pnpm is required on the server but was not found in PATH."
  echo "Install pnpm or make it available to non-interactive SSH sessions."
  exit 1
fi

if ! command -v pm2 >/dev/null 2>&1; then
  echo "pm2 is required on the server but was not found in PATH."
  echo "Install pm2 or make it available to non-interactive SSH sessions."
  exit 1
fi

PNPM_BIN="$(command -v pnpm)"
PM2_BIN="$(command -v pm2)"

echo "Fetching latest code..."
git fetch origin "$DEPLOY_BRANCH"
git checkout -B "$DEPLOY_BRANCH" "origin/$DEPLOY_BRANCH"

if [[ -n "$ENV_FILE" ]]; then
  if [[ ! -f "$ENV_FILE" ]]; then
    echo "ENV_FILE was provided but does not exist: $ENV_FILE"
    exit 1
  fi

  echo "Updating .env.local..."
  cp "$ENV_FILE" .env.local
fi

if [[ -n "$BUILD_ARTIFACT" ]]; then
  if [[ ! -f "$BUILD_ARTIFACT" ]]; then
    echo "BUILD_ARTIFACT was provided but does not exist: $BUILD_ARTIFACT"
    exit 1
  fi

  echo "Installing uploaded build..."
  rm -rf .next
  rm -f public/sw.js public/sw.js.map public/workbox-*.js public/workbox-*.js.map
  tar -xzf "$BUILD_ARTIFACT" -C "$DEPLOY_PATH"
fi

if [[ ! -d .next ]]; then
  echo "Missing .next build output. Run pnpm run deploy from your local machine first."
  exit 1
fi

echo "Installing dependencies..."
"$PNPM_BIN" install --frozen-lockfile || "$PNPM_BIN" install

echo "Restarting $APP_NAME with PM2..."
"$PM2_BIN" stop "$APP_NAME" || true
"$PM2_BIN" delete "$APP_NAME" || true
PORT="$APP_PORT" "$PM2_BIN" start "$PNPM_BIN" --name "$APP_NAME" -- start
"$PM2_BIN" save

echo "Deploy complete."
