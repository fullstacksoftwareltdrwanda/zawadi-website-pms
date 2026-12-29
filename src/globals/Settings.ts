import type { GlobalConfig } from 'payload'
import { isAdmin } from '@/lib/access'
import { writeAuditLog } from '@/lib/audit'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'

const DEFAULT_DAYS = [
  { day: 'Monday', open: '08:00', close: '17:00', closed: false },
  { day: 'Tuesday', open: '08:00', close: '17:00', closed: false },
  { day: 'Wednesday', open: '08:00', close: '17:00', closed: false },
  { day: 'Thursday', open: '08:00', close: '17:00', closed: false },
  { day: 'Friday', open: '08:00', close: '17:00', closed: false },
  { day: 'Saturday', open: '08:00', close: '17:00', closed: false },
  { day: 'Sunday', open: '08:00', close: '17:00', closed: false },
]

export const Settings: GlobalConfig = {
  slug: 'settings',
  label: 'Business & Site Settings',
  admin: {
    group: 'Settings',
    description:
      'Update your phone, WhatsApp, opening hours, USD exchange rate, photo watermark, and email alerts.',
  },
  access: {
    read: ({ req }) => {
      if (req.user && (req.user as any).mustChangePassword) return false
      return true
    },
    update: isAdmin,
  },
  hooks: {
    beforeChange: [
      ({ data, originalDoc, context }) => {
        if (!data || context?.skipSettingsHook) return data
        if (
          typeof data.rwfPerUsd === 'number' &&
          originalDoc?.rwfPerUsd !== undefined &&
          data.rwfPerUsd !== originalDoc.rwfPerUsd
        ) {
          data.rateUpdatedAt = new Date().toISOString()
        }
        return data
      },
    ],
    afterChange: [
      async ({ doc, previousDoc, req, context }) => {
        if (context?.skipSettingsHook) return

        // Recompute priceRwf for all properties when rate changes
        if (previousDoc && doc.rwfPerUsd !== previousDoc.rwfPerUsd) {
          const { runRateRecalculate } = await import('@/jobs/runners')
          await runRateRecalculate(req.payload)
        }

        // Rebuild property/development watermarks when watermark settings change
        if (
          previousDoc &&
          (doc.watermarkEnabled !== previousDoc.watermarkEnabled ||
            doc.watermarkPosition !== previousDoc.watermarkPosition ||
            doc.watermarkWidthPercent !== previousDoc.watermarkWidthPercent)
        ) {
          await req.payload.jobs
            .queue({ task: 'mediaRebuildAll', input: {} })
            .catch(async () => {
              const { runMediaRebuildAll } = await import('@/jobs/runners')
              return runMediaRebuildAll(req.payload)
            })
        }

        await writeAuditLog({
          payload: req.payload,
          req,
          actorId: req.user?.id,
          action: 'update',
          collection: 'settings',
          summary: 'Updated site settings',
        })
        safeRevalidateTags(CACHE_TAGS.settings)
      },
    ],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: '1. Contact & Hours',
          description: 'Your public business name, phone numbers, office address, and opening hours.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'name',
                  label: 'Company Name',
                  type: 'text',
                  defaultValue: 'ZAWADI HOMES',
                  required: true,
                },
                {
                  name: 'email',
                  label: 'Public Contact Email',
                  type: 'email',
                  defaultValue: 'info@zawa.rw',
                  required: true,
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'callNumber',
                  label: 'Phone Number (Displayed)',
                  type: 'text',
                  defaultValue: '+250 788 211 515',
                  required: true,
                },
                {
                  name: 'whatsappNumber',
                  label: 'WhatsApp Number (Digits only, e.g. 250788211515)',
                  type: 'text',
                  defaultValue: '250788211515',
                  required: true,
                },
              ],
            },
            {
              name: 'addressText',
              label: 'Office Address',
              type: 'text',
              defaultValue: 'Kigali, Rwanda',
              required: true,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'taglineEn',
                  label: 'Slogan (English)',
                  type: 'text',
                  defaultValue: 'Beyond Property. Building Legacy.',
                  required: true,
                },
                {
                  name: 'taglineFr',
                  label: 'Slogan (French)',
                  type: 'text',
                  defaultValue: 'Au-delà de la propriété. Bâtir un héritage.',
                  required: true,
                },
              ],
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'instagramUrl',
                  label: 'Instagram Link (Optional)',
                  type: 'text',
                  defaultValue: '',
                  admin: { description: 'Leave blank to hide the Instagram icon.' },
                },
                {
                  name: 'tiktokUrl',
                  label: 'TikTok Link (Optional)',
                  type: 'text',
                  defaultValue: '',
                  admin: { description: 'Leave blank to hide the TikTok icon.' },
                },
              ],
            },
            {
              name: 'openingHours',
              label: 'Weekly Opening Hours',
              type: 'array',
              maxRows: 7,
              defaultValue: DEFAULT_DAYS,
              admin: {
                description: 'Used on the Contact page and site footer.',
              },
              fields: [
                {
                  type: 'row',
                  fields: [
                    { name: 'day', label: 'Day', type: 'text', required: true },
                    { name: 'open', label: 'Opens', type: 'text', defaultValue: '08:00', required: true },
                    { name: 'close', label: 'Closes', type: 'text', defaultValue: '17:00', required: true },
                    { name: 'closed', label: 'Closed all day', type: 'checkbox', defaultValue: false },
                  ],
                },
              ],
            },
          ],
        },
        {
          label: '2. Currency & Watermark',
          description: 'USD-to-RWF exchange rate and automatic ZAWADI HOMES photo watermark.',
          fields: [
            {
              type: 'row',
              fields: [
                {
                  name: 'rwfPerUsd',
                  label: 'RWF per 1 USD Exchange Rate',
                  type: 'number',
                  defaultValue: 1400,
                  required: true,
                  min: 1,
                },
                {
                  name: 'defaultVisitFee',
                  label: 'Default Visit Charge (RWF)',
                  type: 'number',
                  defaultValue: 0,
                  min: 0,
                },
                {
                  name: 'rateUpdatedAt',
                  label: 'Exchange Rate Last Updated',
                  type: 'date',
                  defaultValue: () => new Date().toISOString(),
                  admin: { readOnly: true },
                },
              ],
            },
            {
              name: 'watermarkEnabled',
              label: 'Add ZAWADI HOMES Watermark to Property & Development Photos',
              type: 'checkbox',
              defaultValue: true,
              admin: {
                description:
                  'Changing watermark settings automatically updates existing property and development photos.',
              },
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'watermarkPosition',
                  label: 'Watermark Corner',
                  type: 'select',
                  defaultValue: 'bottom-left',
                  options: [
                    { label: 'Bottom Left', value: 'bottom-left' },
                    { label: 'Bottom Right', value: 'bottom-right' },
                  ],
                },
                {
                  name: 'watermarkWidthPercent',
                  label: 'Watermark Size (% of photo width, 10–40)',
                  type: 'number',
                  defaultValue: 22,
                  min: 10,
                  max: 40,
                },
              ],
            },
          ],
        },
        {
          label: '3. Email & Alerts',
          description: 'Choose which email addresses receive alerts and daily summaries.',
          fields: [
            {
              name: 'adminRecipients',
              label: 'Notification Email Addresses',
              type: 'textarea',
              defaultValue: 'info@zawa.rw',
              admin: {
                description:
                  'Separate multiple email addresses with commas (for example: info@zawa.rw, michelle@zawa.rw).',
              },
              access: {
                read: isAdmin,
              },
            },
            {
              name: 'instantVisitAlerts',
              label: 'Send instant email alert whenever a visitor taps Visit or Book',
              type: 'checkbox',
              defaultValue: false,
            },
            {
              type: 'row',
              fields: [
                {
                  name: 'dailyDigestEnabled',
                  label: 'Send daily summary email',
                  type: 'checkbox',
                  defaultValue: true,
                },
                {
                  name: 'digestHour',
                  label: 'Daily Summary Hour (Kigali 24h time, 0–23)',
                  type: 'number',
                  defaultValue: 18,
                  min: 0,
                  max: 23,
                },
              ],
            },
          ],
        },
        {
          label: '4. WhatsApp & Advanced',
          description: 'Pre-filled WhatsApp message templates and technical website defaults.',
          fields: [
            {
              name: 'visitTemplateEn',
              label: 'WhatsApp Visit Message (English)',
              type: 'text',
              defaultValue:
                "Hello ZAWADI HOMES, I'd like to arrange a visit to {reference} – {title} in {location}. When can I come?",
              admin: {
                description:
                  'Keep {reference}, {title}, and {location} so they fill in automatically.',
              },
            },
            {
              name: 'visitTemplateFr',
              label: 'WhatsApp Visit Message (French)',
              type: 'text',
              defaultValue:
                'Bonjour ZAWADI HOMES, je souhaiterais organiser une visite de {reference} – {title} à {location}. Quand puis-je venir ?',
            },
            {
              name: 'bookingTemplateEn',
              label: 'WhatsApp Booking Message (English)',
              type: 'text',
              defaultValue:
                "Hello ZAWADI HOMES, I'd like to book {reference} – {title} in {location}. Please share the booking fee and next steps.",
            },
            {
              name: 'bookingTemplateFr',
              label: 'WhatsApp Booking Message (French)',
              type: 'text',
              defaultValue:
                "Bonjour ZAWADI HOMES, je souhaiterais réserver {reference} – {title} à {location}. Merci de m'indiquer les frais de réservation et les étapes suivantes.",
            },
            {
              type: 'collapsible',
              label: 'Website SEO & System Settings (Optional)',
              admin: {
                initCollapsed: true,
                description: 'Default browser title, map starting coordinates, and automatic cleanup.',
              },
              fields: [
                {
                  name: 'defaultTitle',
                  label: 'Default Website Title',
                  type: 'text',
                  defaultValue: 'ZAWADI HOMES · Properties in Kigali and Rwanda',
                },
                {
                  name: 'heroVideoUrl',
                  label: 'Welcome Background Video URL (Optional)',
                  type: 'text',
                  defaultValue: '',
                  admin: {
                    description: 'Uploaded automatically from Settings → Welcome Background Video.',
                  },
                },
                {
                  name: 'defaultDescription',
                  label: 'Default Google Search Summary',
                  type: 'text',
                  defaultValue: 'Beyond Property. Building Legacy.',
                },
                {
                  name: 'defaultOgImage',
                  label: 'Default Social Share Image',
                  type: 'upload',
                  relationTo: 'media',
                  filterOptions: { usage: { equals: 'general' } },
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'mapCentreLat', label: 'Default Map Latitude', type: 'number', defaultValue: -1.9441 },
                    { name: 'mapCentreLng', label: 'Default Map Longitude', type: 'number', defaultValue: 30.0619 },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    { name: 'visitDays', label: 'Keep Visit Stats (Days)', type: 'number', defaultValue: 365, min: 30 },
                    { name: 'inquiryDays', label: 'Keep Old Inquiries (Days)', type: 'number', defaultValue: 730, min: 30 },
                  ],
                },
                {
                  type: 'row',
                  fields: [
                    {
                      name: 'lastDailyRunDate',
                      label: 'Last Daily Summary Run',
                      type: 'text',
                      admin: { readOnly: true },
                      access: { read: isAdmin },
                    },
                    {
                      name: 'lastMaintenanceRunDate',
                      label: 'Last Lease Check Run',
                      type: 'text',
                      admin: { readOnly: true },
                      access: { read: isAdmin },
                    },
                  ],
                },
              ],
            },
          ],
        },
      ],
    },
  ],
}
