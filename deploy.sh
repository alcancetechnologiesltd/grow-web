#!/bin/bash

# Load configuration
if [ -f ./config.env ]; then
  source ./config.env
else
  echo "❌ config.env not found!"
  exit 1
fi

echo "🚀 Starting deployment for $APP_NAME ($DOMAIN)"

# Ensure dependencies
sudo apt update -y
sudo apt install -y nginx certbot python3-certbot-nginx

# Build app
cd "$APP_PATH" || exit
echo "📦 Installing dependencies..."
npm ci --omit=dev
echo "🏗️  Building Next.js app..."
npm run build

# Start or restart PM2 process
echo "🔁 Starting app with PM2..."
pm2 delete "$APP_NAME" 2>/dev/null || true
pm2 start "npm -- start -- -p $APP_PORT" --name "$APP_NAME"
pm2 save
pm2 startup systemd -u $USER --hp $HOME

# Create NGINX config
echo "⚙️  Generating NGINX config..."
NGINX_CONF=/etc/nginx/sites-available/$DOMAIN

sudo bash -c "cat > $NGINX_CONF" <<EOF
upstream ${APP_NAME}_app {
    server 127.0.0.1:$APP_PORT;
}

server {
    listen 80;
    listen [::]:80;
    server_name $DOMAIN;

    location /.well-known/acme-challenge/ {
        root /var/www/html;
    }

    location / {
        return 301 https://\$host\$request_uri;
    }
}

server {
    listen 443 ssl http2;
    listen [::]:443 ssl http2;
    server_name $DOMAIN;

    ssl_certificate /etc/letsencrypt/live/$DOMAIN/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/$DOMAIN/privkey.pem;
    include /etc/letsencrypt/options-ssl-nginx.conf;
    ssl_dhparam /etc/letsencrypt/ssl-dhparams.pem;

    location / {
        proxy_pass http://127.0.0.1:$APP_PORT;
        proxy_http_version 1.1;
        proxy_set_header Upgrade \$http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host \$host;
        proxy_cache_bypass \$http_upgrade;
    }
}
EOF

# Enable site
sudo ln -sf $NGINX_CONF /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx

# Issue or renew SSL cert
echo "🔒 Setting up SSL with Certbot..."
sudo certbot --nginx -d $DOMAIN -d  --non-interactive --agree-tos -m $EMAIL || true

# Reload NGINX again after certbot changes
sudo nginx -t && sudo systemctl reload nginx

echo "✅ Deployment completed successfully!"
echo "🌐 Visit: https://$DOMAIN"
