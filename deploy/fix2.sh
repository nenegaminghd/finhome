#!/bin/bash
set -e
echo "=== Full Fix: Port conflict + DB auth ==="

DB_PASS="Finhome2026Secure"
PG_CONF=$(find /etc/postgresql -name postgresql.conf | head -1)
PG_HBA=$(find /etc/postgresql -name pg_hba.conf | head -1)
PG_DIR=$(dirname "$PG_CONF")

echo "PostgreSQL config: $PG_CONF"

# Check if local PG is running
if systemctl is-active --quiet postgresql; then
  echo "Local PostgreSQL is running"
else
  echo "Local PostgreSQL not running, attempting start..."
  systemctl start postgresql || true
fi

# Docker occupies port 5432 - use port 5433 for local PG
echo "--- Switching local PostgreSQL to port 5433 ---"
sed -i "s/^#*port = .*/port = 5433/" "$PG_CONF"
# Make sure listen_addresses is set
grep -q "^listen_addresses" "$PG_CONF" || echo "listen_addresses = 'localhost'" >> "$PG_CONF"
sed -i "s/^#*listen_addresses = .*/listen_addresses = 'localhost'/" "$PG_CONF"

# Fix pg_hba.conf: remove old finhome md5 rules, add scram rules
grep -v "finhome" "$PG_HBA" > /tmp/pg_hba_clean
cp /tmp/pg_hba_clean "$PG_HBA"
echo "host    finhome         finhome         127.0.0.1/32            scram-sha-256" >> "$PG_HBA"
echo "host    finhome         finhome         ::1/128                 scram-sha-256" >> "$PG_HBA"

# Restart PostgreSQL to apply port change
systemctl restart postgresql
sleep 3

echo "--- PostgreSQL status ---"
systemctl is-active postgresql && echo "Running OK" || echo "FAILED"
ss -tnlp | grep 5433 || echo "WARNING: port 5433 not found in listeners"

# Set the password
sudo -u postgres psql -p 5433 -c "ALTER USER finhome WITH PASSWORD '${DB_PASS}';" 2>/dev/null || \
  sudo -u postgres psql -p 5433 -c "CREATE USER finhome WITH PASSWORD '${DB_PASS}';" 

sudo -u postgres psql -p 5433 -c "CREATE DATABASE finhome OWNER finhome;" 2>/dev/null || true
sudo -u postgres psql -p 5433 -c "GRANT ALL PRIVILEGES ON DATABASE finhome TO finhome;" 2>/dev/null || true

echo "--- Testing connection on port 5433 ---"
PGPASSWORD="${DB_PASS}" psql -U finhome -h 127.0.0.1 -p 5433 -d finhome -c "SELECT 1;" 2>&1

# Update .env
NEXTAUTH_SECRET=$(openssl rand -base64 32)
cat > /var/www/finhome/.env << ENVEOF
DATABASE_URL=postgresql://finhome:${DB_PASS}@127.0.0.1:5433/finhome
NEXTAUTH_SECRET=${NEXTAUTH_SECRET}
NEXTAUTH_URL=https://finhome.sdrpnetwork.com
NODE_ENV=production
ENVEOF

echo "--- .env written ---"
cat /var/www/finhome/.env

echo "=== Running Prisma push ==="
cd /var/www/finhome
npx prisma db push --skip-generate
npx prisma db seed || true

echo "=== Building Next.js ==="
npm run build

echo "=== Nginx config ==="
rm -f /etc/nginx/sites-enabled/default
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
nginx -t && systemctl restart nginx && echo "Nginx OK"

echo "=== Starting app on port 3001 ==="
pm2 delete finhome 2>/dev/null || true
cd /var/www/finhome
PORT=3001 pm2 start npm --name finhome -- start
pm2 save

echo ""
echo "========================================="
echo " DEPLOYMENT COMPLETE!"
echo " App: http://finhome.sdrpnetwork.com"
echo " DB on port 5433 (separate from Docker)"
echo "========================================="
pm2 list
