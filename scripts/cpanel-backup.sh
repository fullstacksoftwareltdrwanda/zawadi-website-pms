#!/bin/sh
set -eu

# ZAWADI HOMES cPanel Rotating Backup (lean 7-day retention for shared disk)
# Suggested cron (02:00 Kigali time / 00:00 UTC):
#   0 0 * * * /home/zawa/apps/zawa/app/scripts/cpanel-backup.sh >> /home/zawa/apps/zawa/logs/backup.log 2>&1

APP_BASE="/home/zawa/apps/zawa"
SHARED_DIR="${APP_BASE}/shared"
BACKUP_DIR="${SHARED_DIR}/backups"
DATE_TAG="$(date -u +'%Y-%m-%d_%H-%M')"
DB_DUMP="${BACKUP_DIR}/zawa_db_${DATE_TAG}.dump"
MEDIA_TAR="${BACKUP_DIR}/zawa_media_${DATE_TAG}.tar.gz"
KEEP_DAYS="${BACKUP_KEEP_DAYS:-7}"

if [ ! -f "${SHARED_DIR}/.env" ]; then
  echo "ERROR: Missing ${SHARED_DIR}/.env"
  exit 1
fi

DATABASE_URL="$(grep '^DATABASE_URL=' "${SHARED_DIR}/.env" | cut -d= -f2-)"
if [ -z "${DATABASE_URL}" ]; then
  echo "ERROR: DATABASE_URL missing in .env"
  exit 1
fi

mkdir -p "${BACKUP_DIR}"
chmod 700 "${BACKUP_DIR}"

echo "[$(date -u +'%Y-%m-%dT%H:%M:%SZ')] Dumping PostgreSQL database..."
pg_dump -Fc "${DATABASE_URL}" -f "${DB_DUMP}"
chmod 600 "${DB_DUMP}"

echo "[$(date -u +'%Y-%m-%dT%H:%M:%SZ')] Archiving private-media and media..."
tar -czf "${MEDIA_TAR}" -C "${SHARED_DIR}" private-media media
chmod 600 "${MEDIA_TAR}"

# Prune backups older than KEEP_DAYS (default 7 days)
find "${BACKUP_DIR}" -type f \( -name 'zawa_db_*.dump' -o -name 'zawa_media_*.tar.gz' \) -mtime +"${KEEP_DAYS}" -delete

echo "[$(date -u +'%Y-%m-%dT%H:%M:%SZ')] Backup complete: $(basename "${DB_DUMP}"), $(basename "${MEDIA_TAR}")"
