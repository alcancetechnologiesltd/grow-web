#!/usr/bin/env bash
set -euo pipefail

cd "$(dirname "$0")/.."

if [[ "${1:-}" == "-h" || "${1:-}" == "--help" ]]; then
  cat <<EOF
Usage: pnpm run deploy

Checks that the working tree is clean and has no secrets, builds locally,
pushes main if it is ahead of origin, uploads the .next build (and the
runtime env file) to the server, then runs ./deploy.sh there.

Clean tree guard: the script never commits for you. It refuses to deploy
while tracked files have uncommitted changes or there are untracked files
that are not ignored. Commit (or stash, or ignore) them first.

Secret scan: pnpm run scan:secrets runs before the build; any finding stops
the deploy (false positives go in .secret-scan-allowlist).

Branch guard: only the main branch may deploy. The script aborts if your
checked-out branch is not main.

Required (set in .env.deploy, see .env.deploy.example):
  DEPLOY_HOST       SSH target, e.g. alcance@164.68.103.109.

Optional:
  DEPLOY_PATH       Existing repo path on server. Default: /home/alcance/projects/alcance/grow-web
  DEPLOY_BRANCH     Branch the server deploys. Default: main
  DEPLOY_SSH_PORT   SSH port. Default: 22
  APP_NAME          PM2 process name. Default: grow-web
  APP_PORT          PORT exported for the app. Default: 3002
  RUN_LINT=1        Run pnpm lint before build (off by default: eslint config currently fails to load)
  RUN_TESTS=0       Skip pnpm test when a test script exists
  SYNC_ENV=0        Do not upload the runtime env file
  ENV_SOURCE        Runtime env file to upload as .env.local. Default: .env.local
  SKIP_GIT_PUSH=1   Do not push before deploy
  ALLOW_DIRTY=1     Deploy a build of a working tree with uncommitted or untracked
                    changes (nothing is committed; the build will not match a commit)
EOF
  exit 0
fi

if [[ $# -gt 0 ]]; then
  echo "Unknown argument: $1" >&2
  echo "Usage: pnpm run deploy" >&2
  exit 1
fi

ENV_FILE=".env.deploy"
if [[ -f "$ENV_FILE" ]]; then
  set -a
  # shellcheck disable=SC1091
  source "$ENV_FILE"
  set +a
fi

EXPECTED_BRANCH="main"

APP_NAME="${APP_NAME:-grow-web}"
APP_PORT="${APP_PORT:-3002}"
DEPLOY_PATH="${DEPLOY_PATH:-/home/alcance/projects/alcance/grow-web}"
DEPLOY_HOST="${DEPLOY_HOST:-}"
DEPLOY_SSH_PORT="${DEPLOY_SSH_PORT:-22}"
DEPLOY_BRANCH="${DEPLOY_BRANCH:-$EXPECTED_BRANCH}"
RUN_LINT="${RUN_LINT:-0}"
RUN_TESTS="${RUN_TESTS:-1}"
SKIP_GIT_PUSH="${SKIP_GIT_PUSH:-0}"
ALLOW_DIRTY="${ALLOW_DIRTY:-0}"
SYNC_ENV="${SYNC_ENV:-1}"
ENV_SOURCE="${ENV_SOURCE:-.env.local}"

if [[ -z "$DEPLOY_HOST" ]]; then
  echo "DEPLOY_HOST is required. Set it in $ENV_FILE (see ${ENV_FILE}.example)." >&2
  exit 1
fi

CURRENT_BRANCH="$(git rev-parse --abbrev-ref HEAD)"
if [[ "$CURRENT_BRANCH" != "$EXPECTED_BRANCH" ]]; then
  echo "Refusing to deploy: only branch '$EXPECTED_BRANCH' deploys but you are on '$CURRENT_BRANCH'." >&2
  echo "Run 'git checkout $EXPECTED_BRANCH' first." >&2
  exit 1
fi

for cmd in git pnpm ssh scp tar; do
  if ! command -v "$cmd" >/dev/null 2>&1; then
    echo "$cmd is required."
    exit 1
  fi
done

# Never commit on the user's behalf: refuse a working tree with uncommitted
# changes to tracked files or untracked files that are not ignored.
dirty="$(git status --porcelain --untracked-files=all)"
if [[ -n "$dirty" ]]; then
  if [[ "$ALLOW_DIRTY" == "1" ]]; then
    echo "Warning: ALLOW_DIRTY=1, deploying a working tree with uncommitted changes:" >&2
    echo "$dirty" >&2
  else
    echo "Refusing to deploy: the working tree has uncommitted changes or untracked files:" >&2
    echo "$dirty" >&2
    echo "Commit what belongs in git, gitignore what does not, then run pnpm run deploy again." >&2
    exit 1
  fi
fi

echo "Scanning tracked files for secrets..."
node scripts/scan-secrets.mjs

echo "Installing dependencies locally..."
pnpm install --frozen-lockfile

if [[ "$RUN_LINT" == "1" ]]; then
  echo "Running lint..."
  pnpm lint
fi

if [[ "$RUN_TESTS" == "1" ]] && node -e "const p=require('./package.json'); process.exit(p.scripts && p.scripts.test ? 0 : 1)" >/dev/null 2>&1; then
  echo "Running tests..."
  pnpm test
fi

echo "Building locally..."
pnpm build

if [[ ! -f .next/BUILD_ID ]]; then
  echo "Build did not create .next/BUILD_ID."
  exit 1
fi

release_id="$(date -u +%Y%m%d%H%M%S)-$(git rev-parse --short HEAD)"
build_artifact="/tmp/${APP_NAME}-next-${release_id}.tar.gz"
remote_build_artifact="/tmp/${APP_NAME}-next-${release_id}.tar.gz"
remote_env_file="/tmp/${APP_NAME}-env-${release_id}"
env_arg=""

cleanup() {
  rm -f "$build_artifact"
}
trap cleanup EXIT

# The next-pwa service worker is generated into public/ at build time and is
# gitignored, so it ships with the build artifact.
pwa_files=()
for f in public/sw.js public/sw.js.map public/workbox-*.js public/workbox-*.js.map; do
  [[ -f "$f" ]] && pwa_files+=("$f")
done

echo "Packaging .next build..."
tar -czf "$build_artifact" --exclude=.next/cache .next "${pwa_files[@]}"

if [[ "$SKIP_GIT_PUSH" != "1" ]]; then
  echo "Checking $CURRENT_BRANCH against origin..."
  git fetch --quiet origin "$CURRENT_BRANCH"
  ahead="$(git rev-list --count "origin/$CURRENT_BRANCH..HEAD")"
  behind="$(git rev-list --count "HEAD..origin/$CURRENT_BRANCH")"
  if [[ "$behind" != "0" ]]; then
    echo "Refusing to deploy: $CURRENT_BRANCH is $behind commit(s) behind origin/$CURRENT_BRANCH. Pull first." >&2
    exit 1
  fi
  if [[ "$ahead" != "0" ]]; then
    echo "Pushing $CURRENT_BRANCH ($ahead commit(s) ahead of origin)..."
    git push origin "$CURRENT_BRANCH"
  else
    echo "$CURRENT_BRANCH is up to date with origin; nothing to push."
  fi
fi

if [[ "$SYNC_ENV" == "1" && -f "$ENV_SOURCE" ]]; then
  echo "Uploading $ENV_SOURCE..."
  scp -P "$DEPLOY_SSH_PORT" "$ENV_SOURCE" "$DEPLOY_HOST:$remote_env_file"
  env_arg="ENV_FILE='$remote_env_file'"
elif [[ "$SYNC_ENV" == "1" ]]; then
  echo "Warning: SYNC_ENV=1 but $ENV_SOURCE was not found locally; keeping the server's .env.local."
fi

echo "Uploading build artifact..."
scp -P "$DEPLOY_SSH_PORT" "$build_artifact" "$DEPLOY_HOST:$remote_build_artifact"

echo "Deploying on server..."
ssh -p "$DEPLOY_SSH_PORT" "$DEPLOY_HOST" "\
  set -euo pipefail; \
  cd '$DEPLOY_PATH'; \
  chmod +x ./deploy.sh; \
  DEPLOY_PATH='$DEPLOY_PATH' \
  DEPLOY_BRANCH='$DEPLOY_BRANCH' \
  BUILD_ARTIFACT='$remote_build_artifact' \
  $env_arg \
  APP_NAME='$APP_NAME' \
  APP_PORT='$APP_PORT' \
  bash ./deploy.sh; \
  rm -f '$remote_build_artifact' '$remote_env_file'"

echo "Local build deployed to $DEPLOY_HOST:$DEPLOY_PATH (branch $DEPLOY_BRANCH)"
