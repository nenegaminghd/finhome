#!/bin/bash
# FinHome deployment script for Ubuntu 24.04
# Run as root: bash deploy.sh

set -e

APP_DIR="/var/www/finhome"
APP_PORT=3001
REPO_URL="https://github.com/nenegaminghd/finhome.git"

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
