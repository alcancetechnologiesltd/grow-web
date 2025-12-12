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

# Ensure dependencies (nginx + certbot)
sudo apt update -y
sudo apt install -y nginx certbot python3-certbot-nginx

# Build app
cd "$APP_PATH" || { echo "❌ APP_PATH ($APP_PATH) not found"; exit 1; }
echo "📦 Installing dependencies..."
pnpm install
echo "🏗️  Building Next.js app..."
pnpm run build

# Start or restart PM2 process
echo "🔁 Starting app with PM2..."
pm2 delete "$APP_NAME" 2>/dev/null || true
pm2 start "ppnpm -- start -- -p $APP_PORT" --name "$APP_NAME"
pm2 save

# Setup pm2 systemd startup (best-effort)
sudo env PATH=$PATH:/usr/bin pm2 startup systemd -u "$USER" --hp "$HOME" || true

# Create HTTP-only NGINX config (so nginx can start while certs are not present)
echo "⚙️  Generating HTTP-only NGINX config..."
NGINX_CONF="/etc/nginx/sites-available/${DOMAIN}"

sudo bash -c "cat > $NGINX_CONF" <<EOF
upstream ${APP_NAME}_upstream {
    server 127.0.0.1:${APP_PORT};
}

server {
    listen 80;
    listen [::]:80;
    server_name ${DOMAIN};

    # allow certbot HTTP challenge
    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    # proxy to app
    location / {
        proxy_pass http://127.0.0.1:${APP_PORT};
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_set_header X-Real-IP \$remote_addr;
        proxy_set_header X-Forwarded-For \$proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto \$scheme;
        proxy_read_timeout 90;
    }
}
EOF

# Enable site and reload nginx (HTTP only)
sudo ln -sf "$NGINX_CONF" /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl reload nginx

# Run certbot for single domain
echo "🔒 Requesting/renewing SSL certificate for $DOMAIN"
if ! sudo certbot --nginx -d "$DOMAIN" --non-interactive --agree-tos -m "$EMAIL"; then
  echo "⚠️ Certbot failed. Check DNS/ports and run certbot manually if necessary."
else
  echo "🔐 Certbot succeeded; HTTPS should be configured."
fi

# Final nginx test & reload
sudo nginx -t && sudo systemctl reload nginx

echo "✅ Deployment finished. Visit: https://$DOMAIN"
