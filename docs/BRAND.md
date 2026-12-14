# ZAWADI HOMES: Brand Guidelines

## 1. Identity & Meaning
- **Brand Name:** ZAWADI HOMES
- **Tagline (EN):** Beyond Property. Building Legacy.
- **Tagline (FR):** Au-delà de la propriété. Bâtir un héritage.
- **Origin & Purpose:** *Zawadi* means *gift* in Swahili. A home or plot of land is something passed across generations; ZAWADI HOMES treats every sale, rental, valuation, and management decision across Kigali and Rwanda with calm permanence and accountability.

## 2. Logo & Gift Home Icon
- **Icon (`brand/icon.svg` & `brand/icon-dark.svg`):** Constructed on a 120×120 grid featuring a deep teal navy house (`#0F3B4C`, stroke width 12 roof) wrapped in a warm gold gift ribbon and bow (`#C9A66B`). Dark-tab variation flips the house and roof to canvas `#F6F7F5` while keeping the ribbon gold.
- **Lockups (`brand/lockup.html`, `brand/lockup-primary.svg`, `brand/lockup-reversed.svg`):**
  - **Primary horizontal lockup:** Gift Home icon left (`2.4×` wordmark cap height), wordmark `ZAWADI HOMES` in Plus Jakarta Sans 700, `0.08em` tracking, primary `#0F3B4C`.
  - **Stacked lockup:** Icon centred above the wordmark for compact squares and footer emblems.
  - **Reversed lockup:** `#FFFFFF` house and wordmark paired with `#C9A66B` ribbon on primary backgrounds.
  - **Icon only:** Favicons (`16px`, `32px`), Apple Touch icon (`180px`), PWA icons (`192px`, `512px` maskable with 10% safe padding).
  - **Watermark lockup (`public/brand/watermark-lockup.png`):** `1200px` master PNG with reversed wordmark centered on a `#0F3B4C` plate at `85%` opacity (`14px` corner radius). Applied automatically by the server to property and development uploads only (transparent outside the plate; never described as copy protection).
- **Clear Space & Sizing:** Maintain at least `0.5×` icon height clear space on all four sides. Minimum icon size `24px`; minimum primary lockup width `120px`.

## 3. Colour Palette (Light Mode Only)
| Token | Hex | Role & Accessibility |
|-------|-----|----------------------|
| `primary` | `#0F3B4C` | Deep Teal Navy · Primary buttons, display headings, header accents, logo mark |
| `secondary` | `#5E8C8A` | Muted Sage Teal · Secondary decorative icons and accents |
| `accent` | `#C9A66B` | Warm Gold · Decorative ribbon, dividers, hairline flourishes only (never body text) |
| `canvas` | `#F6F7F5` | Off-White Canvas · Default page background |
| `surface` | `#FFFFFF` | Crisp White · Cards, sticky panels, forms, elevated sheets |
| `ink` | `#1E2A32` | Charcoal Ink · High-contrast body copy |
| `muted` | `#5F6B73` | Muted Slate · Secondary text (`>= 4.5:1` contrast against canvas and surface) |
| `border` | `#E3E7E4` | Hairline Border · Cards, dividers, inputs |
| `success` | `#2E7D5B` | Available badge (12% tint surface, charcoal `ink` label + colour dot) |
| `warning` | `#C98A2B` | Reserved badge (12% tint surface, charcoal `ink` label + colour dot) |
| `info` | `#3D6A99` | Under construction badge (12% tint surface, charcoal `ink` label + colour dot) |
| `danger` | `#B5523B` | Sold badge & inline form validation text |
| `neutral` | `#8A949C` | Occupied & Inactive badges (12% tint surface, charcoal `ink` label + colour dot) |

## 4. Typography
- **Display & Headings:** `Plus Jakarta Sans` (`500`, `600`, `700`), self-hosted via `next/font` (`latin` & `latin-ext`) and bundled in `brand/fonts/`.
  - Hero Display: `36px / 1.1` mobile, `56px / 1.05` desktop (`700`)
  - H1: `32px / 1.15` mobile, `48px / 1.1` desktop (`700`)
  - H2: `26px / 1.2` mobile, `36px / 1.15` desktop (`600`)
  - H3: `20px / 1.3` mobile, `22px / 1.3` desktop (`600`)
  - Price figures: `24px / 1.1` mobile, `32px / 1.1` desktop (`700`)
- **Body & Controls:** `Inter` (`400`, `500`), self-hosted (`latin` & `latin-ext`): `16px / 1.6` mobile, `17px / 1.65` desktop. Buttons and form labels `15px / 1.2` (`500`). Small text `14px / 1.5`.

## 5. Imagery Guidelines
- Use authentic, well-lit photographs of real Rwandan properties, land parcels, and construction progress. Never use AI-generated property photos or stock placeholders.
- Strip all EXIF and GPS metadata on ingest, orient via EXIF `.rotate()`, and emit AVIF (q=50) and WebP (q=80) across `480px`, `960px`, `1600px`, and `2200px` widths.
- Watermark property and development imagery server-side (`22%` width, `3%` edge margin, bottom-left default). Team portraits, testimonials, and general editorial visuals stay unwatermarked.

## 6. Graphics & Icons
- Use crisp 1.5px/2px `lucide-react` outline icons consistent across property features (`parking-circle`, `droplet`, `zap`, `shield-check`, `trees`, `wifi`, `fence`, `battery-charging`, `sun`, `armchair`, `lock`, `waves`) and services (`home`, `trending-up`, `key-round`, `building-2`, `calculator`, `map`).
- Pair every status colour indicator with an explicit text label ("Available", "Reserved", "Sold", etc.) so state is never communicated by colour alone.

## 7. Voice & Microcopy
- Sentence case everywhere (headings, buttons, form labels, navigation links), reserving capitals for ZAWADI HOMES, Rwandan places, and acronyms (RWF, USD, PDF).
- Calm, direct, and honest. Address the reader as *you*. Never use hype words ("seamless", "unlock") or exclamation marks in public UI strings.
- French text uses proper accented characters and French typographic spacing before `:`, `;`, and `?`.

## 8. Digital Style & Components
- Content container max width `1200px` (`24px` mobile gutter, `40px` desktop gutter); editorial prose constrained to `68ch`.
- Corners: `10px` on inputs/buttons, `16px` on cards/modals, `14px` on images, `9999px` on badges/chips.
- Visible `2px` `#0F3B4C` focus ring with `2px` offset; minimum `44×44px` touch targets; all motion disabled under `prefers-reduced-motion: reduce`.

## 9. Marketing & Owner Collateral
- **Open Graph cards (`public/brand/og-default.png`):** `1200×630` canvas `#F6F7F5` header bar in `#0F3B4C`, primary lockup, gold ribbon divider, and bilingual/brand metadata; individual property listings use their `960px` watermarked cover derivative.
- **Email & PDF documents:** Clean `#FFFFFF` cards on `#F6F7F5` backdrop, ZAWADI HOMES wordmark header, Kigali footer (`ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw`), and grouped single-currency tables (`OwnerReport.tsx`).

## 10. Do's and Don'ts
- **Do:** Keep pages calm and uncluttered; show exact prices and fees upfront before a visitor clicks WhatsApp; display authentic initials (`MS`) when a team photo has not yet been uploaded.
- **Don't:** Stretch, skew, rotate, or recolour the Gift Home icon; place accent gold `#C9A66B` on body copy; add payment buttons, login gates, ad pixels, or AI-written filler anywhere on the site.
