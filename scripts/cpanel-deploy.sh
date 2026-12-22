#!/bin/sh
set -eu

# ZAWADI HOMES cPanel Zero-Guess Deployment Script (PM2 standalone on 127.0.0.1:3100)
# Usage: upload release tarball to /home/zawa/apps/zawa/zawa-release.tar.gz, then run this script.

export PATH="$HOME/.local/bin:/usr/local/bin:$PATH"

APP_BASE="/home/zawa/apps/zawa"
APP_DIR="${APP_BASE}/app"
SHARED_DIR="${APP_BASE}/shared"
TARBALL="${APP_BASE}/zawa-release.tar.gz"

if [ -f "${TARBALL}" ]; then
  echo "==> Backing up current code before extraction..."
  rm -rf "${APP_BASE}/app.prev"
  if [ -d "${APP_DIR}" ]; then
    cp -a "${APP_DIR}" "${APP_BASE}/app.prev"
  fi
  echo "==> Extracting ${TARBALL} into ${APP_DIR}..."
  mkdir -p "${APP_DIR}"
  tar -xzf "${TARBALL}" -C "${APP_DIR}"
  rm -f "${TARBALL}"
fi

cd "${APP_DIR}"
ln -sf "${SHARED_DIR}/.env" "${APP_DIR}/.env"

echo "==> Installing dependencies..."
NODE_ENV=development pnpm install --frozen-lockfile --store-dir "${HOME}/.local/share/pnpm-store"

echo "==> Running forward-only Payload migrations..."
NODE_ENV=production pnpm payload migrate

echo "==> Building Next.js standalone bundle..."
NODE_ENV=production pnpm build
rm -rf .next/standalone/.next/static .next/standalone/public
cp -r .next/static .next/standalone/.next/static
cp -r public .next/standalone/public
ln -sf "${SHARED_DIR}/.env" .next/standalone/.env

echo "==> Reloading PM2 zawa-homes..."
pm2 startOrReload "${APP_BASE}/ecosystem.config.cjs"
pm2 save

echo "==> Verifying local health endpoint..."
for i in 1 2 3 4 5; do
  if curl -fsS --max-time 5 http://127.0.0.1:3100/api/health | grep -q '"ok":true'; then
    echo "Health check passed."
    rm -rf "${APP_BASE}/app.prev"
    exit 0
  fi
  sleep 2
done

echo "ERROR: Health check failed! Previous release preserved at ${APP_BASE}/app.prev"
exit 1
