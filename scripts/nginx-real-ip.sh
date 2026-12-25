#!/usr/bin/env bash
# Make nginx see each visitor's real IP behind Cloudflare, for the three Grow
# sites (grow, lms, grow-api), and stop passing on X-Forwarded-For values the
# visitor made up.
#
# Why: grow.alcance.ng, lms.alcance.ng and grow-api.alcance.ng sit behind
# Cloudflare, so nginx's $remote_addr is a Cloudflare address, and
# $proxy_add_x_forwarded_for keeps whatever X-Forwarded-For the visitor sent.
# grow-web and grow-be rate-limit login, sign-up and code checks per IP, so a
# forged header gave every request a fresh limit.
#
# What it does (edits the live site files in place, keeping Certbot's lines):
#   1. writes /etc/nginx/snippets/cloudflare-real-ip.conf: set_real_ip_from
#      for Cloudflare's ranges + real_ip_header CF-Connecting-IP. nginx then
#      uses CF-Connecting-IP only on connections that really come from
#      Cloudflare, so the header can't be forged by going to the server
#      directly.
#   2. includes it in each Grow site's server blocks;
#   3. sets X-Forwarded-For to $remote_addr (now the real visitor) instead of
#      appending to the visitor's own value.
# Backs up each file first, runs nginx -t, and restores the backups if the
# test fails. Safe to run again.
#
# Run on the server:  sudo bash nginx-real-ip.sh
# Cloudflare's ranges: https://www.cloudflare.com/ips/ (checked 2026-12-25).
set -euo pipefail

if [[ $EUID -ne 0 ]]; then
  echo "Please run as root: sudo bash $0" >&2
  exit 1
fi

SITES=(grow.alcance.ng lms.alcance.ng grow-api.alcance.ng)
SNIPPET=/etc/nginx/snippets/cloudflare-real-ip.conf
BACKUP_DIR=/etc/nginx/backup-real-ip-$(date +%Y%m%d-%H%M%S)

CF_RANGES=(
  173.245.48.0/20 103.21.244.0/22 103.22.200.0/22 103.31.4.0/22
  141.101.64.0/18 108.162.192.0/18 190.93.240.0/20 188.114.96.0/20
  197.234.240.0/22 198.41.128.0/17 162.158.0.0/15 104.16.0.0/13
  104.24.0.0/14 172.64.0.0/13 131.0.72.0/22
  2400:cb00::/32 2606:4700::/32 2803:f800::/32 2405:b500::/32
  2405:8100::/32 2a06:98c0::/29 2c0f:f248::/32
)

mkdir -p "$BACKUP_DIR"
[[ -f "$SNIPPET" ]] && cp -a "$SNIPPET" "$BACKUP_DIR/"

{
  echo "# Cloudflare in front: trust CF-Connecting-IP only from Cloudflare."
  echo "# Written by grow-web/scripts/nginx-real-ip.sh"
  for r in "${CF_RANGES[@]}"; do echo "set_real_ip_from $r;"; done
  echo "real_ip_header CF-Connecting-IP;"
} > "$SNIPPET"

for site in "${SITES[@]}"; do
  f="/etc/nginx/sites-available/$site"
  if [[ ! -f "$f" ]]; then
    echo "Skipping $site: $f not found"
    continue
  fi
  cp -a "$f" "$BACKUP_DIR/$site"

  # Include the snippet after each server_name line (every server block).
  if ! grep -q "snippets/cloudflare-real-ip.conf" "$f"; then
    sed -i -E "s|^([[:space:]]*server_name[[:space:]]+$site;)|\1\n    include $SNIPPET;|" "$f"
  fi

  # Replace the visitor-controlled X-Forwarded-For with the real address.
  sed -i 's|proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;|proxy_set_header X-Forwarded-For $remote_addr;|' "$f"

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
  if [[ -f "$BACKUP_DIR/$(basename "$SNIPPET")" ]]; then
    cp -a "$BACKUP_DIR/$(basename "$SNIPPET")" "$SNIPPET"
  else
    rm -f "$SNIPPET"
  fi
  nginx -t && systemctl reload nginx
  exit 1
fi
