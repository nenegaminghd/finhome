#!/bin/bash
echo "=== Diagnostic ==="
PG_HBA=$(find /etc/postgresql -name pg_hba.conf | head -1)
echo "--- pg_hba.conf (last 20 lines) ---"
tail -20 "$PG_HBA"
echo "--- .env file ---"
cat /var/www/finhome/.env 2>/dev/null || echo "NOT FOUND"
echo "--- PostgreSQL users ---"
sudo -u postgres psql -c "\du finhome"
echo "--- Testing psql connection ---"
PGPASSWORD="Finhome2026Secure" psql -U finhome -h 127.0.0.1 -d finhome -c "SELECT 1;" 2>&1
echo "--- PostgreSQL listening ---"
ss -tnlp | grep 5432
