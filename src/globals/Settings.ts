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
  admin: {
    group: 'Settings',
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
    { name: 'name', type: 'text', defaultValue: 'ZAWADI HOMES', required: true },
    { name: 'taglineEn', type: 'text', defaultValue: 'Beyond Property. Building Legacy.', required: true },
    { name: 'taglineFr', type: 'text', defaultValue: 'Au-delà de la propriété. Bâtir un héritage.', required: true },
    { name: 'addressText', type: 'text', defaultValue: 'Kigali, Rwanda', required: true },
    { name: 'mapCentreLat', type: 'number', defaultValue: -1.9441 },
    { name: 'mapCentreLng', type: 'number', defaultValue: 30.0619 },
    {
      name: 'openingHours',
      type: 'array',
      maxRows: 7,
      defaultValue: DEFAULT_DAYS,
      fields: [
        { name: 'day', type: 'text', required: true },
        { name: 'open', type: 'text', defaultValue: '08:00', required: true },
        { name: 'close', type: 'text', defaultValue: '17:00', required: true },
        { name: 'closed', type: 'checkbox', defaultValue: false },
      ],
    },
    { name: 'whatsappNumber', type: 'text', defaultValue: '250788211515', required: true },
    { name: 'callNumber', type: 'text', defaultValue: '+250 788 211 515', required: true },
    { name: 'email', type: 'email', defaultValue: 'info@zawa.rw', required: true },
    { name: 'instagramUrl', type: 'text', defaultValue: '' },
    { name: 'tiktokUrl', type: 'text', defaultValue: '' },
    { name: 'rwfPerUsd', type: 'number', defaultValue: 1400, required: true, min: 1 },
    { name: 'rateUpdatedAt', type: 'date', defaultValue: () => new Date().toISOString() },
    { name: 'watermarkEnabled', type: 'checkbox', defaultValue: true },
    {
      name: 'watermarkPosition',
      type: 'select',
      defaultValue: 'bottom-left',
      options: [
        { label: 'Bottom Left', value: 'bottom-left' },
        { label: 'Bottom Right', value: 'bottom-right' },
      ],
    },
    { name: 'watermarkWidthPercent', type: 'number', defaultValue: 22, min: 10, max: 40 },
    {
      name: 'adminRecipients',
      type: 'textarea',
      defaultValue: 'info@zawa.rw',
      admin: {
        description: 'Comma-separated email addresses for admin notifications (Admin only).',
      },
      access: {
        read: isAdmin,
      },
    },
    { name: 'instantVisitAlerts', type: 'checkbox', defaultValue: false },
    { name: 'dailyDigestEnabled', type: 'checkbox', defaultValue: true },
    { name: 'digestHour', type: 'number', defaultValue: 18, min: 0, max: 23 },
    {
      name: 'visitTemplateEn',
      type: 'text',
      defaultValue:
        "Hello ZAWADI HOMES, I'd like to arrange a visit to {reference} – {title} in {location}. When can I come?",
    },
    {
      name: 'visitTemplateFr',
      type: 'text',
      defaultValue:
        'Bonjour ZAWADI HOMES, je souhaiterais organiser une visite de {reference} – {title} à {location}. Quand puis-je venir ?',
    },
    {
      name: 'bookingTemplateEn',
      type: 'text',
      defaultValue:
        "Hello ZAWADI HOMES, I'd like to book {reference} – {title} in {location}. Please share the booking fee and next steps.",
    },
    {
      name: 'bookingTemplateFr',
      type: 'text',
      defaultValue:
        "Bonjour ZAWADI HOMES, je souhaiterais réserver {reference} – {title} à {location}. Merci de m'indiquer les frais de réservation et les étapes suivantes.",
    },
    {
      name: 'defaultTitle',
      type: 'text',
      defaultValue: 'ZAWADI HOMES · Properties in Kigali and Rwanda',
    },
    {
      name: 'defaultDescription',
      type: 'text',
      defaultValue: 'Beyond Property. Building Legacy.',
    },
    {
      name: 'defaultOgImage',
      type: 'upload',
      relationTo: 'media',
      filterOptions: { usage: { equals: 'general' } },
    },
    { name: 'visitDays', type: 'number', defaultValue: 365, min: 30 },
    { name: 'inquiryDays', type: 'number', defaultValue: 730, min: 30 },
    {
      name: 'lastDailyRunDate',
      type: 'text',
      admin: { readOnly: true },
      access: { read: isAdmin },
    },
    {
      name: 'lastMaintenanceRunDate',
      type: 'text',
      admin: { readOnly: true },
      access: { read: isAdmin },
    },
  ],
}
