#!/bin/bash
set -e
echo "=== Fixing PostgreSQL auth ==="

PG_HBA=$(find /etc/postgresql -name pg_hba.conf | head -1)
echo "pg_hba.conf: $PG_HBA"

# Remove any duplicate finhome lines we may have added before
grep -v "finhome" "$PG_HBA" > /tmp/pg_hba_clean.conf
cp /tmp/pg_hba_clean.conf "$PG_HBA"

# Add proper auth rules
echo "host    finhome         finhome         127.0.0.1/32            md5" >> "$PG_HBA"
echo "host    finhome         finhome         ::1/128                 md5" >> "$PG_HBA"

# Reset password to be sure
sudo -u postgres psql -c "ALTER USER finhome WITH PASSWORD 'Finhome2026Secure!';"
systemctl reload postgresql
sleep 2

echo "=== Running Prisma DB push ==="
cd /var/www/finhome
npx prisma db push --skip-generate
npx prisma db seed || true

echo "=== Building Next.js ==="
npm run build

echo "=== Configuring Nginx ==="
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
nginx -t && systemctl restart nginx
echo "Nginx OK"

echo "=== Starting app with PM2 ==="
pm2 delete finhome 2>/dev/null || true
cd /var/www/finhome
PORT=3001 pm2 start npm --name finhome -- start
pm2 save

# Setup PM2 to start on boot
pm2 startup systemd -u root --hp /root 2>&1 | grep "sudo\|systemctl env" | bash || true

echo ""
echo "========================================="
echo " DEPLOYMENT COMPLETE!"
echo " App running: http://66.179.139.61:3001"
echo " Domain:      http://finhome.sdrpnetwork.com"
echo "========================================="
pm2 list
