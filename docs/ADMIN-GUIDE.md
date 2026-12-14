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
The Dashboard summarizes live visitor metrics (unique non-bot visitors today and last 7 days), open WhatsApp visit/booking requests, new contact inquiries, subscriber counts, property status counts, leases ending within 60 days, urgent maintenance items, and **Needs your attention** unread notifications (refreshes every 60 seconds). Click **Open** to inspect a record or **Mark as read** to clear it.

---

## 3. Adding & Publishing a Property
Open **Properties > Properties > Create New**. The form follows step-by-step tabs:
1. **Basics:** Enter English Title (and optional French translation under the locale toggle), **For Sale** or **For Rent**, property type, and status (**Available**, **Reserved**, **Under Construction**, **Occupied**, **Sold**, or **Inactive**). Inactive listings are hidden everywhere; Sold and Occupied listings remain accessible only via direct link with an unavailable notice.
2. **Price & Fees:** Enter price, base currency (**RWF** or **USD**), period (`total` for sale/land; `monthly` or `yearly` for rent), and optional **Visit Fee** / **Booking Fee** (`0` displays "No visit fee" / "No booking fee").
3. **Location & Map:** Select District and Sector (add new sectors under **Properties > Locations**). For map coordinates, right-click the plot on Google Maps, click the latitude/longitude numbers to copy them, and paste them into **Latitude** and **Longitude**.
4. **Details & Description:** Add plot size (required for Land), bedrooms/bathrooms (residential), Amenities/Features, and English/French description.
5. **Photos & Watermark:** Upload photos to the **Gallery**. The first image is the cover photo. The server converts uploads to fast AVIF/WebP sizes, strips camera GPS/EXIF metadata, and composites the **ZAWADI HOMES** watermark mark (which identifies the brand when photos are shared and is not copy protection).
6. **Virtual Tour & Publish:** Optionally paste an HTTPS YouTube, Vimeo, or Matterport link, check **Featured** if desired, and set **Published** on. Publishing is blocked until at least one photo is attached.

---

## 4. Managing Developments, Requests & Content
- **Reserving a Property After WhatsApp:** When visitors tap **Visit** or **Book**, they land in WhatsApp with a prefilled reference message, and an entry is logged in **Requests > Intents** (plus an instant alert email). After agreeing a booking in WhatsApp, update that Intent's status and open the Property to set its status to **Reserved**.
- **Inquiries & Meeting Requests:** Review messages under **Requests > Inquiries** and switch status from **New** to **Handled**.
- **Developments Under Construction:** Manage stage, completion percentage, expected date, cover photo, and dated updates under **Properties > Developments**. Changing `progressStage` to **Completed** automatically moves linked `Under construction` properties to **Available**.
- **Editing Pages & Navigation:** Edit any public page (**Home**, **About**, **Services**, **Contact**, **Fees**, **Privacy**, **Terms**, or create new custom pages) under **Website > Pages** by dragging/editing blocks. Drafts autosave; click **Publish** when ready. Update header/footer menus under **Website > Navigation**.
- **Services, Team & Testimonials:** Edit the 6 services under **Website > Services**. Add/update Michelle's portrait photo and bio under **Website > Team Members** (initials "MS" display automatically if no photo is uploaded). Testimonials under **Website > Testimonials** remain hidden on the site when none are published.

---

## 5. Settings & Exchange Rate
Under **Settings**:
- Update opening hours (7 days), phone, WhatsApp digits (`250788211515`), public email (`info@zawa.rw`), address, Instagram/TikTok URLs (hidden when blank), and WhatsApp message wording templates.
- Update **RWF per USD** (starts at `1,400`). Saving triggers an automatic recalculation of `priceRwf` across all properties and stamps the exchange-rate date.
- Adjust watermark position (`bottom-left` or `bottom-right`) and width percentage (`10–40%`); saving automatically regenerates watermarks across property and development photos.

---

## 6. Newsletter & Campaigns
- **Subscribers (`Requests > Subscribers`):** Visitors confirm via double opt-in link. Click **Export CSV** to download the full list with status and timestamps.
- **Campaigns (`Requests > Campaigns`):** Write the English subject and rich-text body (plus French translation), save draft, and click **Send to confirmed subscribers**. Confirm the displayed recipient count to queue delivery (each email sends in the subscriber's locale with an instant unsubscribe link).

---

## 7. Property Management (PMS) & Owner Reports
All records under **Management** stay strictly private to you (no client, owner, or tenant logins exist, and no payments are recorded in the system):
- **Owners & Tenants:** Store contact names, phones, optional emails, and notes (no national ID or bank fields exist).
- **Units & Leases:** Creating or updating an active lease on a **For Rent** property marks it **Occupied**; once all active leases end, it returns to **Available** if it was Occupied. Sixty days before end date, you receive an in-app notification and email reminder.
- **Maintenance:** Track repairs (`Low`, `Normal`, `Urgent`), vendor name, and cost. Urgent items surface at the top of the Dashboard.
- **Documents:** Upload private PDF/JPEG/PNG files linked to a property, lease, owner, or tenant. Downloads work only while you are logged in via `/api/private-media/[id]`.
- **Monthly Owner Report PDF:** Open any Owner record under **Management > Owners**, choose **From** and **To** dates, click **Download PDF report** to inspect properties, currency-grouped active leases, maintenance costs, and document counts, or click **Email report to owner** to send it straight to their saved email address.
