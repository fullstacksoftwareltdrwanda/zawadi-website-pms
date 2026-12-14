#!/usr/bin/env bash
set -euo pipefail

# ZAWADI HOMES Nightly Backup (Section 19.5)
# Scheduled daily at 02:00 Kigali time via cron/systemd

SHARED_DIR="/var/www/zawa/shared"
BACKUP_DIR="${SHARED_DIR}/backups"
DATE_TAG="$(date -u +'%Y-%m-%d_%H-%M')"
DB_DUMP="${BACKUP_DIR}/zawa_db_${DATE_TAG}.dump"
MEDIA_TAR="${BACKUP_DIR}/zawa_media_${DATE_TAG}.tar.gz"
REMOTE_BUCKET="${RCLONE_REMOTE:-zawa-b2:zawa-backups}"

if [ -f "${SHARED_DIR}/.env" ]; then
  set -a
  source "${SHARED_DIR}/.env"
  set +a
fi

mkdir -p "${BACKUP_DIR}"

echo "[1/3] Dumping PostgreSQL database..."
pg_dump -Fc "${DATABASE_URL}" -f "${DB_DUMP}"

echo "[2/3] Archiving private and public media..."
tar -czf "${MEDIA_TAR}" -C "${SHARED_DIR}" private-media media

echo "[3/3] Copying backups off-server with rclone..."
rclone copy "${DB_DUMP}" "${REMOTE_BUCKET}/db/"
rclone copy "${MEDIA_TAR}" "${REMOTE_BUCKET}/media/"

# Local 30-day pruning
find "${BACKUP_DIR}" -type f -mtime +30 -delete

echo "Backup completed successfully at ${DATE_TAG}."
