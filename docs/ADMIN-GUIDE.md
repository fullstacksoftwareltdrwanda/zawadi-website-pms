# ZAWADI HOMES: Owner Control Room Guide

Welcome, Michelle. This guide covers every day-to-day workflow inside your private control room without touching code.

---

## 1. Signing In & Security
- **Control Room URL:** `http://localhost:3000/zawa/admin` locally and `https://zawa.rw/zawa/admin` in production (`/admin` redirects cleanly to `/zawa/admin`; not linked publicly and blocked from search engines).
- **Admin Credentials:** Sign in with `admin@zawa.rw` and the configured password (`INITIAL_ADMIN_PASSWORD`). Passwords require **at least 8 characters**.
- **Account Lockout & Recovery:** Sessions last **8 hours**, after which you sign in again. Five wrong passwords lock the account for **15 minutes** (wait 15 minutes or ask your developer to run `pnpm admin:recover` over SSH if you forgot your password).
- **Updating Your Profile:** Click **Account** in the top header (or under **Settings**) to change your name, email (confirmation sent to the new address), avatar photo, or password.

---

## 2. Dashboard Overview
The Dashboard opens with quick-action shortcuts (`+ Add a New Property`, `Website Pages`, `Photos & Images`, `Services`, `Team Members`, `Phone & USD Rate`, `WhatsApp Requests`, `Owners & Reports`) plus a collapsible 4-step property guide. Below the shortcuts, live summary widgets show unique human visitors today and last 7 days, open WhatsApp requests, new messages/meetings, subscriber counts, property status counts, leases ending within 60 days, urgent repairs, and **Needs your attention** unread alerts (refreshes every 60 seconds). Click **Open** to inspect a record or **Mark as read** to clear it.

---

## 3. Adding & Publishing a Property
Click **+ Add a New Property** on the Dashboard (or open **Properties > Properties > Create New**). The form has 4 simple tabs plus a right-hand **Publish & Status** panel:
1. **1. Essentials & Price:** Enter the English Title (switch to **FR** at the top only if adding French), choose **For Sale** or **For Rent**, **Property Type**, **Price**, **Currency** (`RWF` or `USD`), and **Property Description**. Open **Visit & Booking Fees** only if you want to set fees above `0` (leaving `0` displays "No visit fee" / "No booking fee").
2. **2. Photos & Video:** Add photos to **Property Photos**. The first image becomes the cover photo, photo descriptions auto-fill if left blank, and the **ZAWADI HOMES** watermark is added automatically. Optionally paste an HTTPS YouTube, Vimeo, or Matterport virtual tour link.
3. **3. Location & Features:** Select **District** and **Sector** (sectors automatically filter by your chosen district; add new sectors under **Properties > Districts & Sectors**). Optionally add rooms/plot size, **Amenities & Features**, or paste Google Maps **Latitude** and **Longitude** coordinates.
4. **4. Search & Advanced (Optional):** Web link slug and RWF equivalent are filled automatically; optional Google search title/summary fields live here.
5. **Right Sidebar (Publish & Status):** Set **Availability Status**, optionally check **Feature on Home Page**, and turn on **Show on Website (Published)** when ready (at least one photo is required to publish). Inactive listings are hidden everywhere; Sold and Occupied listings remain accessible only via direct link with an unavailable notice.

---

## 4. Managing Developments, Requests & Content
- **Reserving a Property After WhatsApp:** When visitors tap **Visit** or **Book**, they land in WhatsApp with a prefilled reference message, and an entry is logged in **Requests > WhatsApp Requests** (plus an alert email if enabled). After agreeing a booking in WhatsApp, update that request's status and open the Property to set its status to **Reserved**.
- **Messages & Meeting Requests:** Review messages under **Requests > Messages & Meetings** and switch status from **New (Needs Reply)** to **Handled**.
- **Developments Under Construction:** Manage stage, completion percentage, expected date, cover photo, and dated updates under **Properties > Developments**. Changing `Current Stage` to **Completed** automatically moves linked `Under Construction` properties to **Available**.
- **Editing Pages & Menus:** Edit any public page (**Home**, **About**, **Services**, **Contact**, **Fees**, **Privacy**, **Terms**, or create new custom pages) under **Website > Website Pages** by adding/dragging plain-English sections. Drafts autosave; click **Publish** when ready. Update header/footer menus under **Website > Menus & Footer**.
- **Services, Team & Testimonials:** Edit services under **Website > Services**, team portraits and bios under **Website > Team Members** (initials display automatically if no photo is uploaded), and client reviews under **Website > Testimonials** (hidden on the site when none are published).

---

## 5. Settings & Exchange Rate
Open **Settings > Business & Site Settings**:
- **1. Contact & Hours:** Update company name, opening hours (7 days), phone, WhatsApp digits (`250788211515`), public email (`info@zawa.rw`), office address, and optional Instagram/TikTok URLs (hidden when blank).
- **2. Currency & Watermark:** Update **RWF per 1 USD Exchange Rate** (starts at `1,400`; saving automatically recalculates RWF prices across all USD properties) and watermark position/size (saving automatically updates existing property and development photos).
- **3. Email & Alerts:** Manage notification email recipients, instant WhatsApp tap alerts, and daily summary emails.
- **4. WhatsApp & Advanced:** Edit pre-filled WhatsApp message wording templates or expand optional SEO/system defaults.

---

## 6. Newsletter & Campaigns
- **Subscribers (`Requests > Newsletter Subscribers`):** Visitors confirm via double opt-in link. Click **Export CSV** to download the full list with status and timestamps.
- **Email Newsletters (`Requests > Email Newsletters`):** Write the English subject and message (plus French translation if desired), save draft, and click **Send to confirmed subscribers**. Confirm the displayed recipient count to queue delivery.

---

## 7. Property Management (PMS) & Owner Reports
All records under **Management** stay strictly private to you (no client, owner, or tenant logins exist, and no payments are recorded in the system):
- **Property Owners & Tenants:** Store contact names, phones, optional emails, and private notes.
- **Units & Leases:** Creating or updating an active lease on a **For Rent** property automatically marks it **Occupied**; once all active leases end, it returns to **Available** if it was Occupied. Sixty days before end date, you receive an in-app alert and email reminder.
- **Repairs & Maintenance:** Track repairs (`Low`, `Normal`, `Urgent`), vendor name, and cost. Urgent open items surface at the top of the Dashboard.
- **Private Documents:** Upload private PDF/JPEG/PNG files linked to a property, lease, owner, or tenant. Downloads work only while you are signed in.
- **Monthly Owner Report PDF:** Open any Owner record under **Management > Property Owners**, choose **From** and **To** dates, click **Download PDF report**, or click **Email report to owner** to send it straight to their saved email address.
