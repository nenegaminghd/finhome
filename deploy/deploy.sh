#!/bin/bash
# FinHome full deployment script for Ubuntu 24.04
# Usage: curl -fsSL https://raw.githubusercontent.com/nenegaminghd/finhome/master/deploy/deploy.sh | bash

set -e
APP_DIR="/var/www/finhome"
APP_PORT=3001
REPO_URL="https://github.com/nenegaminghd/finhome.git"
DB_PASS="Finhome2026Secure!"

echo "=== FinHome Deployment Starting ==="
export DEBIAN_FRONTEND=noninteractive
apt-get update -q

# Node.js 20
if ! command -v node &>/dev/null || [[ $(node -v | cut -d. -f1 | tr -d v) -lt 20 ]]; then
  echo "--- Installing Node.js 20 ---"
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
echo "Node: $(node -v)"

# Required packages
apt-get install -y git nginx postgresql postgresql-contrib

systemctl enable --now postgresql
systemctl enable --now nginx

# PM2
npm install -g pm2 2>/dev/null || npm install -g pm2

# PostgreSQL: setup finhome user + db
sudo -u postgres psql -c "CREATE USER finhome WITH PASSWORD '${DB_PASS}';" 2>/dev/null || true
sudo -u postgres psql -c "CREATE DATABASE finhome OWNER finhome;" 2>/dev/null || true
sudo -u postgres psql -c "GRANT ALL PRIVILEGES ON DATABASE finhome TO finhome;" 2>/dev/null || true

# Clone repo
rm -rf "$APP_DIR"
git clone "$REPO_URL" "$APP_DIR"
cd "$APP_DIR"

# Create .env
NEXTAUTH_SECRET=$(openssl rand -base64 32)
cat > "$APP_DIR/.env" << ENVEOF
DATABASE_URL=postgresql://finhome:${DB_PASS}@localhost:5432/finhome
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
NEXTAUTH_URL=https://finhome.sdrpnetwork.com
NODE_ENV=production
ENVEOF

echo "--- Installing packages ---"
npm ci

echo "--- Prisma setup ---"
npx prisma generate
npx prisma db push --skip-generate
npx prisma db seed || true

echo "--- Building Next.js (this takes a few minutes) ---"
npm run build

echo "--- Nginx config ---"
cat > /etc/nginx/sites-available/finhome << 'NGINXEOF'
server {
    listen 80;
    server_name finhome.sdrpnetwork.com;
    client_max_body_size 10M;
    location / {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
    }
}
NGINXEOF

ln -sfn /etc/nginx/sites-available/finhome /etc/nginx/sites-enabled/finhome
rm -f /etc/nginx/sites-enabled/default
nginx -t && systemctl reload nginx

echo "--- Starting with PM2 ---"
pm2 delete finhome 2>/dev/null || true
cd "$APP_DIR"
PORT=$APP_PORT pm2 start npm --name finhome -- start
pm2 save
env PATH="$PATH:/usr/bin" pm2 startup systemd -u root --hp /root | tail -1 | bash || true

echo ""
echo "========================================="
echo " DEPLOYMENT COMPLETE!"
echo " App:  http://finhome.sdrpnetwork.com"
echo " Port: $APP_PORT"
echo " DB:   finhome @ localhost:5432"
echo "========================================="


echo "=== FinHome Deploy Script ==="

# 1. Install Node.js 20 if missing
if ! command -v node &> /dev/null; then
  echo "Installing Node.js 20..."
  curl -fsSL https://deb.nodesource.com/setup_20.x | bash -
  apt-get install -y nodejs
fi
echo "Node: $(node -v) | npm: $(npm -v)"

# 2. Install PM2 globally if missing
if ! command -v pm2 &> /dev/null; then
  echo "Installing PM2..."
  npm install -g pm2
fi

# 3. Install Nginx if missing
if ! command -v nginx &> /dev/null; then
  echo "Installing Nginx..."
  apt-get install -y nginx
fi

# 4. Clone or pull repo
if [ -d "$APP_DIR/.git" ]; then
  echo "Pulling latest code..."
  cd "$APP_DIR"
  git pull origin master
else
  echo "Cloning repo..."
  mkdir -p "$APP_DIR"
  git clone "$REPO_URL" "$APP_DIR"
  cd "$APP_DIR"
fi

# 5. Install dependencies (skip devDeps in prod)
cd "$APP_DIR"
npm ci --omit=dev

# 6. Check .env exists
if [ ! -f "$APP_DIR/.env.production" ]; then
  echo "ERROR: .env.production missing! Create it first."
  echo "See .env.example for required variables."
  exit 1
fi

# 7. Generate Prisma client and push schema
NODE_ENV=production npx prisma generate
NODE_ENV=production npx prisma db push --skip-generate
NODE_ENV=production npx prisma db seed || true

# 8. Build Next.js
NODE_ENV=production npm run build

# 9. Nginx config
cp "$APP_DIR/deploy/nginx.conf" /etc/nginx/sites-available/finhome
ln -sfn /etc/nginx/sites-available/finhome /etc/nginx/sites-enabled/finhome
nginx -t && systemctl reload nginx

# 10. Start/restart app with PM2
pm2 delete finhome 2>/dev/null || true
PORT=$APP_PORT pm2 start npm --name finhome -- start
pm2 save
pm2 startup systemd -u root --hp /root

echo ""
echo "=== Deployment complete! ==="
echo "App running at http://localhost:$APP_PORT"
echo "Public: http://finhome.sdrpnetwork.com"
