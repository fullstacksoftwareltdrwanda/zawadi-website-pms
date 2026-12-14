#!/usr/bin/env bash
set -euo pipefail

# ZAWADI HOMES Deployment Script (Section 19.4)
TIMESTAMP="$(date +%Y%m%d%H%M%S)"
RELEASE_DIR="/var/www/zawa/releases/${TIMESTAMP}"
CURRENT_LINK="/var/www/zawa/current"
SHARED_DIR="/var/www/zawa/shared"

echo "==> Creating release directory: ${RELEASE_DIR}"
mkdir -p "${RELEASE_DIR}"

# Copy release build artifact cleanly (requires `pnpm build` first)
if [ ! -f ".next/standalone/server.js" ]; then
  echo "ERROR: .next/standalone/server.js missing. Run pnpm build before deploying."
  exit 1
fi

cp -a ./* "${RELEASE_DIR}/"
cp -a .next "${RELEASE_DIR}/.next" 2>/dev/null || true

# Wire static assets and public directory for Next.js standalone runtime (zawa.service)
mkdir -p "${RELEASE_DIR}/.next/standalone/.next"
rm -rf "${RELEASE_DIR}/.next/standalone/.next/static"
cp -a "${RELEASE_DIR}/.next/static" "${RELEASE_DIR}/.next/standalone/.next/static"

mkdir -p "${RELEASE_DIR}/public"
rm -rf "${RELEASE_DIR}/public/media" "${RELEASE_DIR}/.next/standalone/public"
ln -sfn "${SHARED_DIR}/media" "${RELEASE_DIR}/public/media"
cp -a "${RELEASE_DIR}/public" "${RELEASE_DIR}/.next/standalone/public"
ln -sfn "${SHARED_DIR}/media" "${RELEASE_DIR}/.next/standalone/public/media"

# Link shared .env into release and standalone runtime directory
ln -sfn "${SHARED_DIR}/.env" "${RELEASE_DIR}/.env"
ln -sfn "${SHARED_DIR}/.env" "${RELEASE_DIR}/.next/standalone/.env"

# Run forward-only database migrations
echo "==> Running Payload migrations..."
cd "${RELEASE_DIR}"
pnpm payload migrate

# Switch current symlink atomically
echo "==> Switching current symlink..."
ln -sfn "${RELEASE_DIR}" "${CURRENT_LINK}"

# Restart systemd service and verify health
echo "==> Restarting zawa.service..."
sudo systemctl restart zawa.service

echo "==> Checking health endpoint..."
for i in 1 2 3 4 5; do
  if curl -fsS --max-time 5 http://127.0.0.1:3100/api/health | grep -q '"ok":true'; then
    echo "Health check passed."
    break
  fi
  if [ "$i" -eq 5 ]; then
    echo "ERROR: Health check failed after restart."
    exit 1
  fi
  sleep 2
done

# Keep only the 5 most recent releases
cd /var/www/zawa/releases
ls -dt */ | tail -n +6 | xargs -r rm -rf

echo "==> Deployment successfully finished at ${TIMESTAMP}."
