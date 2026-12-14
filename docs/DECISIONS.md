# Decisions and Defaults

This document records architectural, default, and unstated design decisions made for ZAWADI HOMES in accordance with Section 0 and Section 19.9 of the Master Implementation Prompt.

| Decision ID | Topic | Choice | Reason |
|---|---|---|---|
| DEC-001 | Database Engine | PostgreSQL 17/18 (`postgresAdapter`) | Section 0 & 4 mandate PostgreSQL; MariaDB/MySQL forbidden. |
| DEC-002 | Package Manager | pnpm | Section 4 specifies pnpm for reproducible installs. |
| DEC-003 | Default Currency & Rate | RWF default base, 1,400 RWF per 1 USD starting rate | Section 3 explicit default. Editable in Settings. |
| DEC-004 | Admin Hidden Route | `/zawa-control-x7k2q9` | Section 3 & 5.2 security mandate; unlinked, `robots.txt` disallowed, `X-Robots-Tag: noindex, nofollow`. |
| DEC-005 | Auth & Lockout | 8h sessions, 5 failed attempts -> 15 min lockout, min 14 char password | Section 3 & 8.2 authentication controls. |
| DEC-006 | Single Admin Account | Michelle Samatha (`admin@zawa.rw`) as sole admin in production | Section 0, 1, 3 & 8.1 single-admin guarantee. |
| DEC-007 | Visit Tracking | Salted HMAC-SHA256 (`ip:ua:kigaliDate`) truncated to 24 hex chars | Section 3 & 12.4. Zero cookies, zero raw IP storage, 12-month retention. |
| DEC-008 | Watermark Pipeline | Sharp composite on property/development uploads (bottom-left default, 22% width, 3% margin), atomic temp rename | Section 7.11 & 13 specification. |
| DEC-009 | Internationalization | `next-intl` with English default (`/`) and French (`/fr`) localized pathnames | Section 9.1 route structure and language switching. |
| DEC-010 | Private Media Security | Stored in `MEDIA_PRIVATE_DIR` outside web root; Payload static file serving blocked (`isReadingStaticFile -> false`); served solely via `/api/private-media/[id]` | Section 8.5 document and original-photo protection. |
| DEC-011 | Local Derivative Media Route | `src/app/media/[...path]/route.ts` streams watermarked derivatives from `MEDIA_PUBLIC_DIR` in Next.js when Apache is not proxying | Section 5.1 has Apache serve `/media` directly; a Next.js handler ensures `/media/*` also works locally under `pnpm dev` and `next start`. |
| DEC-012 | Unsubscribe Token Derivation | Stateless HMAC-SHA256 keyed with `PAYLOAD_SECRET` verified against SHA-256 `unsubscribeTokenHash` | Section 7.15 stores only `unsubscribeTokenHash` (no plaintext token in DB), while Section 12.4 & 15.2 require an unsubscribe link in every campaign email. |
| DEC-013 | Admin CSP & CSS | Pure CSS custom theme `src/app/(payload)/custom.css`; `frame-ancestors 'none'` on admin; `'unsafe-eval'` strictly limited to `NODE_ENV=development` | Section 8.4 security headers without weakening production public CSP. |
| DEC-014 | Seeded Editable System Pages | `home`, `about`, `services`, `contact`, `fees`, `privacy`, `terms` seeded in Pages collection; creating custom pages rejects fixed route slugs like `properties` and `biens` | Reconciles Section 9.1 (fixed routes precede catch-all) with Section 0.4 & 17.11 (owner edits all page content in Admin). |
| DEC-015 | Self-Hosted Brand Lockup Fonts | Copied verified `Plus Jakarta Sans` & `Inter` `.woff2` files into `brand/fonts/` referenced by `brand/lockup.html` | Section 10.5 requires bundled font rendering via `brand/lockup.html` + Playwright so missing OS fonts never distort wordmark or watermark lockups. |
| DEC-016 | Private Media Collection Resolution | `/api/private-media/[id]` supports `?collection=documents\|media` plus traversal checks, defaulting cleanly across both | `media` and `documents` use separate PostgreSQL sequences starting at `1`; explicit collection disambiguation prevents ID collisions. |
| DEC-017 | Admin Portal URL | Canonical `/zawa/admin` (`http://localhost:3000/zawa/admin`, `https://zawa.rw/zawa/admin`) with legacy `/admin` redirecting to `/zawa/admin` | Explicit client override requesting `/zawa/admin`. Disallowed in `robots.txt` with `X-Robots-Tag: noindex, nofollow`. |
| DEC-018 | Admin Credentials & Minimum Length | Seeded credentials `admin@zawa.rw` / `zawa@2026`, `mustChangePassword: false`, minimum password length 8 characters | Explicit client override requesting direct sign-in with `admin@zawa.rw` and `zawa@2026`. |
