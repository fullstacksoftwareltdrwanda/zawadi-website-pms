import path from 'node:path'
import fs from 'node:fs'
import type { Payload } from 'payload'
import { processMedia } from '@/lib/media'
import { computePriceRwf } from '@/lib/currency'
import { computeLeaseStatus, nextPropertyStatusFromLeases } from '@/lib/pms-rules'
import { getKigaliDate, getKigaliHour } from '@/lib/visits'
import { parseAdminRecipients, sendEmail } from '@/lib/email'
import { getSiteBaseUrl } from '@/lib/seo'
import { deriveUnsubscribeToken } from '@/lib/tokens'
import {
  renderCampaignEmail,
  renderDailySummaryEmail,
  renderLeaseReminderEmail,
} from '@/emails'
import { writeAuditLog } from '@/lib/audit'

const MEDIA_READ_ERROR_MESSAGE =
  'This photo could not be read. Save it as JPEG or PNG and upload it again.'

export async function runMediaProcessForDoc(
  payload: Payload,
  doc: any,
  req?: any
): Promise<any> {
  if (!doc?.id || !doc?.filename) return doc

  const settings = await payload.findGlobal({
    slug: 'settings',
    ...(req ? { req } : {}),
    overrideAccess: true,
  })
  const privateDir = process.env.MEDIA_PRIVATE_DIR || './storage/private-media'
  const originalFilePath = path.resolve(privateDir, doc.filename)

  if (!fs.existsSync(originalFilePath)) {
    return payload.update({
      collection: 'media',
      id: doc.id,
      ...(req ? { req } : {}),
      overrideAccess: true,
      context: { skipMediaHook: true },
      data: {
        processingStatus: 'failed',
        processingError: MEDIA_READ_ERROR_MESSAGE,
      },
    })
  }

  const startedAt = Date.now()
  try {
    const derivatives = await processMedia({
      mediaId: String(doc.id),
      originalFilePath,
      usage: doc.usage || 'property',
      watermarkEnabled: (settings as any)?.watermarkEnabled ?? true,
      watermarkPosition: (settings as any)?.watermarkPosition || 'bottom-left',
      watermarkWidthPercent: (settings as any)?.watermarkWidthPercent || 22,
    })

    const durationMs = Date.now() - startedAt
    if (durationMs > 30_000) {
      console.warn(`[MEDIA_SLOW_WARNING] Media ${doc.id} took ${durationMs}ms (>30s budget).`)
    }

    return payload.update({
      collection: 'media',
      id: doc.id,
      ...(req ? { req } : {}),
      overrideAccess: true,
      context: { skipMediaHook: true },
      data: {
        derivatives,
        processingStatus: 'ready',
        processingError: '',
      },
    })
  } catch (err) {
    console.error(`[MEDIA_PROCESS_FAILED] id=${doc.id}`, err)
    return payload.update({
      collection: 'media',
      id: doc.id,
      ...(req ? { req } : {}),
      overrideAccess: true,
      context: { skipMediaHook: true },
      data: {
        processingStatus: 'failed',
        processingError: MEDIA_READ_ERROR_MESSAGE,
      },
    })
  }
}

export async function runMediaRebuildAll(payload: Payload): Promise<{ processed: number }> {
  let processed = 0
  let page = 1
  let hasNext = true

  while (hasNext) {
    const batch = await payload.find({
      collection: 'media',
      where: {
        usage: { in: ['property', 'development'] },
      },
      limit: 50,
      page,
      overrideAccess: true,
    })

    for (const doc of batch.docs) {
      await runMediaProcessForDoc(payload, doc)
      processed++
    }

    hasNext = batch.hasNextPage
    page++
  }

  return { processed }
}

export async function runRateRecalculate(payload: Payload): Promise<{ updated: number }> {
  const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
  const rate = (settings as any)?.rwfPerUsd || 1400
  let updated = 0
  let page = 1
  let hasNext = true

  while (hasNext) {
    const props = await payload.find({
      collection: 'properties',
      limit: 50,
      page,
      depth: 0,
      overrideAccess: true,
    })

    for (const prop of props.docs) {
      const nextRwf = computePriceRwf(prop.price ?? 0, prop.currency as 'RWF' | 'USD', rate)
      if (nextRwf !== prop.priceRwf) {
        await payload.update({
          collection: 'properties',
          id: prop.id,
          depth: 0,
          overrideAccess: true,
          context: { skipAudit: true },
          data: { priceRwf: nextRwf },
        })
        updated++
      }
    }

    hasNext = props.hasNextPage
    page++
  }

  return { updated }
}

export async function runLeasesSyncStatus(payload: Payload): Promise<{ updatedLeases: number }> {
  let updatedLeases = 0
  let page = 1
  let hasNext = true
  const impactedPropertyIds = new Set<string | number>()

  while (hasNext) {
    const leases = await payload.find({
      collection: 'leases',
      limit: 100,
      page,
      depth: 0,
      overrideAccess: true,
    })

    for (const lease of leases.docs) {
      const computed = computeLeaseStatus(lease.startDate, lease.endDate)
      if (computed !== lease.status) {
        await payload.update({
          collection: 'leases',
          id: lease.id,
          depth: 0,
          overrideAccess: true,
          data: { status: computed },
        })
        updatedLeases++
      }
      if (lease.property) {
        impactedPropertyIds.add(
          typeof lease.property === 'object' ? (lease.property as any).id : lease.property
        )
      }
    }

    hasNext = leases.hasNextPage
    page++
  }

  for (const propId of impactedPropertyIds) {
    const property = await payload
      .findByID({ collection: 'properties', id: propId, depth: 0, overrideAccess: true })
      .catch(() => null)
    if (!property) continue

    const activeLeases = await payload.find({
      collection: 'leases',
      where: {
        and: [{ property: { equals: propId } }, { status: { equals: 'active' } }],
      },
      limit: 1,
      overrideAccess: true,
    })

    const nextStatus = nextPropertyStatusFromLeases({
      listingCategory: property.listingCategory,
      currentPropertyStatus: property.status,
      activeLeaseCount: activeLeases.totalDocs,
    })

    if (nextStatus !== property.status) {
      await payload.update({
        collection: 'properties',
        id: propId,
        depth: 0,
        overrideAccess: true,
        data: { status: nextStatus as any },
      })
    }
  }

  return { updatedLeases }
}

export async function runLeasesReminders(payload: Payload): Promise<{ reminded: number }> {
  const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
  const recipients = parseAdminRecipients((settings as any)?.adminRecipients)

  const now = new Date()
  const cutoff = new Date(now.getTime() + 60 * 24 * 60 * 60 * 1000)

  const activeLeases = await payload.find({
    collection: 'leases',
    where: {
      and: [
        { status: { equals: 'active' } },
        { endDate: { greater_than_equal: now.toISOString() } },
        { endDate: { less_than_equal: cutoff.toISOString() } },
        {
          or: [
            { reminderSent: { equals: false } },
            { reminderSent: { exists: false } },
          ],
        },
      ],
    },
    depth: 1,
    limit: 50,
    overrideAccess: true,
  })

  let reminded = 0
  for (const lease of activeLeases.docs) {
    const prop = typeof lease.property === 'object' ? (lease.property as any) : null
    const tenant = typeof lease.tenant === 'object' ? (lease.tenant as any) : null

    const propTitle =
      (typeof prop?.title === 'string' ? prop.title : prop?.title?.en) ||
      prop?.reference ||
      `Property #${lease.property}`
    const tenantName = tenant?.name || `Tenant #${lease.tenant}`
    const endDateStr = new Date(lease.endDate).toISOString().slice(0, 10)

    await payload.create({
      collection: 'notifications',
      overrideAccess: true,
      data: {
        kind: 'lease',
        message: `Lease ending on ${endDateStr}: ${propTitle} (${tenantName})`,
        link: `/zawa/admin/collections/leases/${lease.id}`,
        read: false,
      },
    })

    const rendered = renderLeaseReminderEmail({
      propertyTitle: propTitle,
      tenantName,
      endDate: endDateStr,
      leaseId: lease.id,
    })

    await sendEmail({
      to: recipients,
      ...rendered,
    }).catch((err) => console.error('[LEASE_REMINDER_EMAIL_ERROR]', err))

    await payload.update({
      collection: 'leases',
      id: lease.id,
      depth: 0,
      overrideAccess: true,
      data: { reminderSent: true } as any,
    })
    reminded++
  }

  return { reminded }
}

export async function runDailyDigest(payload: Payload): Promise<{ sent: boolean }> {
  const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
  if (!(settings as any)?.dailyDigestEnabled) {
    return { sent: false }
  }

  const todayKigali = getKigaliDate()
  const dayStartIso = `${todayKigali}T00:00:00.000+02:00`

  const [visitsRes, intentsRes, inquiriesRes, subscribersRes] = await Promise.all([
    payload.find({
      collection: 'visits',
      where: {
        and: [
          { isBot: { equals: false } },
          { createdAt: { greater_than_equal: dayStartIso } },
        ],
      },
      limit: 5000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.find({
      collection: 'intents',
      where: { createdAt: { greater_than_equal: dayStartIso } },
      limit: 1000,
      depth: 0,
      overrideAccess: true,
    }),
    payload.count({
      collection: 'inquiries',
      where: { createdAt: { greater_than_equal: dayStartIso } },
      overrideAccess: true,
    }),
    payload.count({
      collection: 'subscribers',
      where: { createdAt: { greater_than_equal: dayStartIso } },
      overrideAccess: true,
    }),
  ])

  const uniqueHashes = new Set(visitsRes.docs.map((v) => v.visitorHash))
  const visitRequests = intentsRes.docs.filter((i) => i.type === 'visit').length
  const bookingRequests = intentsRes.docs.filter((i) => i.type === 'booking').length

  const recipients = parseAdminRecipients((settings as any)?.adminRecipients)
  const rendered = renderDailySummaryEmail({
    date: todayKigali,
    uniqueVisitors: uniqueHashes.size,
    visitRequests,
    bookingRequests,
    inquiries: inquiriesRes.totalDocs,
    newSubscribers: subscribersRes.totalDocs,
  })

  await sendEmail({ to: recipients, ...rendered })
  return { sent: true }
}

export async function runRetentionPrunes(payload: Payload): Promise<{
  deletedVisits: number
  deletedInquiries: number
  deletedPendingSubscribers: number
}> {
  const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
  const visitDays = (settings as any)?.visitDays || 365
  const inquiryDays = (settings as any)?.inquiryDays || 730

  const visitCutoff = new Date(Date.now() - visitDays * 86400_000).toISOString()
  const inquiryCutoff = new Date(Date.now() - inquiryDays * 86400_000).toISOString()
  const subscriberCutoff = new Date(Date.now() - 7 * 86400_000).toISOString()

  const oldVisits = await payload.delete({
    collection: 'visits',
    where: { createdAt: { less_than: visitCutoff } },
    overrideAccess: true,
  })

  const oldInquiries = await payload.delete({
    collection: 'inquiries',
    where: {
      and: [
        { status: { equals: 'handled' } },
        { createdAt: { less_than: inquiryCutoff } },
      ],
    },
    overrideAccess: true,
  })

  const oldSubscribers = await payload.delete({
    collection: 'subscribers',
    where: {
      and: [
        { status: { equals: 'pending' } },
        { createdAt: { less_than: subscriberCutoff } },
      ],
    },
    overrideAccess: true,
  })

  return {
    deletedVisits: oldVisits.docs.length,
    deletedInquiries: oldInquiries.docs.length,
    deletedPendingSubscribers: oldSubscribers.docs.length,
  }
}

export async function runCampaignSend(
  payload: Payload,
  campaignId: string | number
): Promise<{ sentCount: number }> {
  const campaignEn = await payload.findByID({
    collection: 'campaigns',
    id: campaignId,
    locale: 'en',
    overrideAccess: true,
  })
  const campaignFr = await payload.findByID({
    collection: 'campaigns',
    id: campaignId,
    locale: 'fr',
    fallbackLocale: 'en',
    overrideAccess: true,
  })

  if (!campaignEn) {
    throw new Error('Campaign not found')
  }

  const base = getSiteBaseUrl()
  let sentCount = 0
  let page = 1
  let hasNext = true

  while (hasNext) {
    const batch = await payload.find({
      collection: 'subscribers',
      where: { status: { equals: 'confirmed' } },
      limit: 100,
      page,
      overrideAccess: true,
    })

    for (const sub of batch.docs) {
      const locale = sub.locale === 'fr' ? 'fr' : 'en'
      const subject =
        locale === 'fr'
          ? (campaignFr.subject as string) || (campaignEn.subject as string)
          : (campaignEn.subject as string)
      const body =
        locale === 'fr'
          ? campaignFr.body || campaignEn.body
          : campaignEn.body

      const { token, tokenHash } = deriveUnsubscribeToken(sub.email)
      if (!sub.unsubscribeTokenHash) {
        await payload.update({
          collection: 'subscribers',
          id: sub.id,
          overrideAccess: true,
          data: { unsubscribeTokenHash: tokenHash },
        })
      }

      const unsubscribeUrl = `${base}/newsletter/unsubscribe?token=${token}`
      const rendered = renderCampaignEmail({
        locale,
        subject,
        body,
        unsubscribeUrl,
      })

      await sendEmail({
        to: sub.email,
        ...rendered,
      })
      sentCount++
    }

    hasNext = batch.hasNextPage
    page++
  }

  await payload.update({
    collection: 'campaigns',
    id: campaignId,
    overrideAccess: true,
    data: {
      status: 'sent',
      sentAt: new Date().toISOString(),
      recipientCount: sentCount,
    },
  })

  await writeAuditLog({
    payload,
    action: 'send',
    collection: 'campaigns',
    documentId: campaignId,
    summary: `Sent campaign "${campaignEn.subject}" to ${sentCount} confirmed subscriber(s).`,
  })

  return { sentCount }
}

export async function runAllScheduledAndQueuedJobs(payload: Payload) {
  const results: Record<string, any> = {}

  // 1. Run queued Payload jobs (media, campaign, rate recalculate)
  try {
    const jobResults = await payload.jobs.run({ limit: 50 })
    results.payloadJobs = jobResults
  } catch (err) {
    console.error('[PAYLOAD_JOBS_RUN_ERROR]', err)
  }

  // Fallback sweep: process any media still stuck in 'queued'
  const queuedMedia = await payload.find({
    collection: 'media',
    where: { processingStatus: { equals: 'queued' } },
    limit: 20,
    overrideAccess: true,
  })
  for (const mediaDoc of queuedMedia.docs) {
    await runMediaProcessForDoc(payload, mediaDoc)
  }
  results.fallbackQueuedMedia = queuedMedia.docs.length

  // 2. Daily maintenance tasks (once per Kigali calendar day)
  const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
  const todayKigali = getKigaliDate()
  const hourKigali = getKigaliHour()
  const digestHour = (settings as any)?.digestHour ?? 18
  const lastMaintenance = (settings as any)?.lastMaintenanceRunDate
  const lastDigest = (settings as any)?.lastDailyRunDate

  const settingsUpdates: Record<string, any> = {}

  if (lastMaintenance !== todayKigali) {
    results.leasesSync = await runLeasesSyncStatus(payload)
    results.leasesReminders = await runLeasesReminders(payload)
    results.pruned = await runRetentionPrunes(payload)
    settingsUpdates.lastMaintenanceRunDate = todayKigali
  }

  // 3. Daily summary digest email (once per Kigali day at or after digestHour)
  if (lastDigest !== todayKigali && hourKigali >= digestHour) {
    results.digest = await runDailyDigest(payload)
    settingsUpdates.lastDailyRunDate = todayKigali
  } else if (lastDigest === todayKigali) {
    results.digestSkipped = 'Already sent today'
  } else {
    results.digestSkipped = `Waiting for ${digestHour}:00 Kigali time (now ${hourKigali}:00)`
  }

  if (Object.keys(settingsUpdates).length > 0) {
    await payload.updateGlobal({
      slug: 'settings',
      overrideAccess: true,
      context: { skipSettingsHook: true },
      data: settingsUpdates,
    })
  }

  return results
}
