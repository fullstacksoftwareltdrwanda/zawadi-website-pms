# ZAWADI HOMES: Deployment & Operations Runbook

This runbook documents all server preparation, staging and production configuration, job scheduling, backups, rollback, and admin recovery steps from Section 19 of the Master Implementation Prompt.

---

## 1. Environment Variables
Keep production secrets in `/var/www/zawa/shared/.env` (`chmod 600`, owned by `zawa`):

| Variable | Purpose |
|---|---|
| `DATABASE_URL` | PostgreSQL connection (`postgres://zawa:<STRONG_PW>@127.0.0.1:5432/zawa_prod`) |
| `PAYLOAD_SECRET` | 64-char random hex secret signing admin sessions and unsubscribe HMACs |
| `NEXT_PUBLIC_SITE_URL` | Canonical origin (`https://zawa.rw` in prod, `https://staging.zawa.rw` in staging) |
| `INITIAL_ADMIN_EMAIL` | Single owner admin email (`admin@zawa.rw`) |
| `INITIAL_ADMIN_PASSWORD` | Temporary first-login password (immediately rotated on first login) |
| `RESEND_API_KEY` | Live Resend API key |
| `EMAIL_FROM` | `ZAWADI HOMES <info@zawa.rw>` |
| `EMAIL_REPLY_TO` | `info@zawa.rw` |
| `EMAIL_MODE` | `send` in staging/production; `log` in local development |
| `MEDIA_PRIVATE_DIR` | `/var/www/zawa/shared/private-media` (outside web roots) |
| `MEDIA_PUBLIC_DIR` | `/var/www/zawa/shared/media` (watermarked derivatives served by Apache `/media`) |
| `VISIT_HASH_SECRET` | 64-char random hex secret salting anonymous daily visitor hashes |
| `JOBS_SECRET` | 64-char random hex bearer token authorizing `/api/internal/jobs/run` |
| `SENTRY_DSN` | Optional Sentry DSN (empty disables Sentry) |
| `NODE_ENV` | `production` |

---

## 2. One-Time Server Preparation
1. Verify Ubuntu 24.04 LTS / Debian 12 server with `sudo` access and Apache 2.4 (`proxy`, `proxy_http`, `ssl`, `headers`, `rewrite`, `expires`, `brotli`, `http2` enabled via `a2enmod`).
2. Install Node.js v24.x LTS, `pnpm`, PostgreSQL 17+, `certbot`, `python3-certbot-apache`, `fail2ban`, and `rclone`.
3. Create PostgreSQL role `zawa` and databases `zawa_prod` and `zawa_staging`.
4. Create non-login app user `zawa` and shared directory structure:
   ```bash
   sudo mkdir -p /var/www/zawa/{releases,shared/private-media,shared/media,shared/backups}
   sudo chown -R zawa:zawa /var/www/zawa
   sudo install -m 600 -o zawa -g zawa .env.example /var/www/zawa/shared/.env
   ```
5. Enable UFW allowing only OpenSSH (key-only SSH), HTTP (80), and HTTPS (443).
6. Obtain TLS certificates for `zawa.rw`, `www.zawa.rw`, and `staging.zawa.rw` via `sudo certbot --apache`.

---

## 3. Apache, systemd, Jobs Timer & fail2ban
1. **Apache virtual hosts:**
   - Install [deploy/apache-zawa.conf](file:///c:/Users/manzi/ZAWADI%20HOMES/deploy/apache-zawa.conf) to `/etc/apache2/sites-available/zawa.conf` (`zawa.rw` on port `3100`, `/media` served directly with `Cache-Control: public, max-age=31536000, immutable`, HTTP->HTTPS redirect).
   - Install staging config (`staging.zawa.rw` on port `3101`, HTTP Basic Auth via `htpasswd -c /etc/apache2/.htpasswd-zawa-staging reviewer`, and `Header always set X-Robots-Tag "noindex, nofollow"`) included cleanly inside [deploy/apache-zawa.conf](file:///c:/Users/manzi/ZAWADI%20HOMES/deploy/apache-zawa.conf) or a dedicated staging vhost file, then enable via `a2ensite` and `systemctl reload apache2`.
2. **Systemd services (`zawa.service` & 5-minute job runner):**
   ```bash
   sudo cp deploy/zawa.service deploy/zawa-jobs.service deploy/zawa-jobs.timer /etc/systemd/system/
   sudo systemctl daemon-reload
   sudo systemctl enable --now zawa.service zawa-jobs.timer
   ```
   `zawa-jobs.timer` invokes `POST http://127.0.0.1:3100/api/internal/jobs/run` every 5 minutes using `Bearer ${JOBS_SECRET}`, processing queued media, campaigns, lease occupancy sync, 60-day lease reminders, daily 18:00 Kigali summary digest, and data retention pruning.
3. **fail2ban (`[zawa-login]`):**
   ```bash
   sudo cp deploy/fail2ban-zawa.conf /etc/fail2ban/filter.d/zawa-login.conf
   sudo cp deploy/fail2ban-zawa-jail.conf /etc/fail2ban/jail.d/zawa-login.conf
   sudo systemctl restart fail2ban
   ```
   Bans offending IPs for 1 hour after 10 `POST /api/users/login` HTTP 401 failures within 10 minutes in Apache logs.

---

## 4. Deploy, Rollback & Seed
Run [scripts/deploy.sh](file:///c:/Users/manzi/ZAWADI%20HOMES/scripts/deploy.sh) from a built release folder (`pnpm build` completed first):
- Creates `/var/www/zawa/releases/<timestamp>`, copies build + prepares `.next/standalone/.next/static` and `.next/standalone/public` + links `.env` and `shared/media`, runs `pnpm payload migrate`, flips `/var/www/zawa/current`, restarts `zawa.service`, verifies `http://127.0.0.1:3100/api/health` returns `{"ok":true}`, and prunes releases older than the last 5.
- Run initial seed once (`pnpm seed`) — on staging/production `TeamMembers` stays draft until Michelle approves.

**Rollback (forward-only migrations):**
```bash
ln -sfn /var/www/zawa/releases/<previous_timestamp> /var/www/zawa/current
sudo systemctl restart zawa.service
curl -fsS http://127.0.0.1:3100/api/health
```

---

## 5. Backups, Restore & Monitoring
1. **Nightly backup (`02:00` Kigali time, `Africa/Kigali` cron on user `zawa`):**
   ```cron
   0 2 * * * /var/www/zawa/current/scripts/backup.sh >> /var/log/zawa-backup.log 2>&1
   ```
   Dumps `pg_dump -Fc` and archives `private-media` + `media`, pushing off-site via `rclone` to Backblaze B2 (`30` local daily retained; configure B2 lifecycle for `12` monthly snapshots).
2. **Monthly staging restore verification:**
   ```bash
   pg_restore --clean --if-exists -d "$STAGING_DATABASE_URL" /var/www/zawa/shared/backups/zawa_db_YYYY-MM-DD_HH-MM.dump
   tar -xzf /var/www/zawa/shared/backups/zawa_media_YYYY-MM-DD_HH-MM.tar.gz -C /var/www/zawa-staging/shared/
   ```
   Verify admin login on `https://staging.zawa.rw/zawa/admin` and check one watermarked property image.
3. **Monitoring & Audits:**
   - **UptimeRobot:** Poll `https://zawa.rw` and `https://zawa.rw/api/health` every 5 minutes.
   - **Logs:** `journalctl -u zawa -f` and `/var/log/apache2/zawa-error.log`.
   - **Dependencies:** Run `pnpm audit` prior to every release.

---

## 6. Lost Admin Password Recovery (Single Admin Architecture)
Over SSH on the server:
```bash
cd /var/www/zawa/current
pnpm admin:recover
```
Resets `admin@zawa.rw` to a fresh cryptographic temporary password, re-enables `mustChangePassword = true`, and records an audit entry. Share the temporary password via a secure channel; Michelle sets her new 8+ character password on sign-in.
