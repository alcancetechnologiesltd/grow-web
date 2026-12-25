#!/usr/bin/env bash
# Let browsers cache Grow's static files again, for grow.alcance.ng and
# lms.alcance.ng.
#
# Why: both sites had
#   add_header Cache-Control "no-cache, no-store, must-revalidate" always;
#   add_header Pragma "no-cache" always;
#   add_header Expires "0" always;
# on every response, including /_next/static JavaScript, CSS and fonts. Every
# visit re-downloaded everything and Back could not restore pages instantly.
#
# Next.js already sends the right header for each response:
#   - /_next/static/* (hashed file names): public, max-age=31536000, immutable
#   - signed-in and per-visitor pages: private, no-cache, no-store
#   - pages rebuilt every few minutes: s-maxage=300, stale-while-revalidate
#   - files in public/ (sw.js, manifest.json): public, max-age=0
# and stale tabs after a deploy are handled by next.config's deploymentId.
# So this script just deletes the three add_header lines.
#
# Compression and HTTP/2 or HTTP/3 to visitors are done by Cloudflare, so
# nginx is left as it is for those.
#
# Backs up each file first, runs nginx -t, and restores the backups if the
# test fails. Safe to run again.
#
# Run on the server:  sudo bash nginx-cache-headers.sh
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Please run as root: sudo bash $0" >&2
  exit 1
fi

SITES=(grow.alcance.ng lms.alcance.ng)
BACKUP_DIR=/etc/nginx/backup-cache-headers-$(date +%Y%m%d-%H%M%S)
mkdir -p "$BACKUP_DIR"

for site in "${SITES[@]}"; do
  f="/etc/nginx/sites-available/$site"
  if [[ ! -f "$f" ]]; then
    echo "Skipping $site: $f not found"
    continue
  fi
  cp -a "$f" "$BACKUP_DIR/$site"
  sed -i -E \
    -e '/^[[:space:]]*add_header[[:space:]]+Cache-Control[[:space:]]+"no-cache, no-store, must-revalidate"[[:space:]]+always;[[:space:]]*$/d' \
    -e '/^[[:space:]]*add_header[[:space:]]+Pragma[[:space:]]+"no-cache"[[:space:]]+always;[[:space:]]*$/d' \
    -e '/^[[:space:]]*add_header[[:space:]]+Expires[[:space:]]+"0"[[:space:]]+always;[[:space:]]*$/d' \
    "$f"
  echo "Updated $site"
done

if nginx -t; then
  systemctl reload nginx
  echo "nginx reloaded. Backups are in $BACKUP_DIR"
else
  echo "nginx -t failed: restoring the backups" >&2
  for site in "${SITES[@]}"; do
    [[ -f "$BACKUP_DIR/$site" ]] && cp -a "$BACKUP_DIR/$site" "/etc/nginx/sites-available/$site"
  done
  nginx -t && systemctl reload nginx
  exit 1
fi
