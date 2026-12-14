import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { guardPublicPost } from '@/lib/request-guard'
import { visitSchema } from '@/lib/validators'
import { getKigaliDate, isCrawlerUserAgent, parseBrowser, parseDeviceType } from '@/lib/visits'
import { parseAdminRecipients, sendEmail } from '@/lib/email'
import { renderVisitAlertEmail } from '@/emails'
import { getCachedSettings } from '@/lib/cms-cache'

export async function POST(req: NextRequest) {
  const guard = await guardPublicPost(req, visitSchema)
  if (!guard.ok) {
    // Still return 204 cleanly on rate limit/bad telemetry? Return guard response only on rate limit / invalid format
    return guard.response
  }

  try {
    const { data, visitorHash, userAgent } = guard
    const isBot = isCrawlerUserAgent(userAgent)
    const deviceType = parseDeviceType(userAgent)
    const browser = parseBrowser(userAgent)

    let referrerHost: string | undefined
    if (data.referrer) {
      try {
        referrerHost = new URL(data.referrer).hostname
      } catch {}
    }

    const cleanPath = (data.path || '/').split('?')[0].slice(0, 500)
    const payload = await getPayload({ config })

    // Check if this visitorHash has already been seen today (for first-visit notification, Section 15.3)
    const todayStart = `${getKigaliDate()}T00:00:00.000+02:00`
    let alreadySeenToday = false
    if (!isBot) {
      const seenCount = await payload.count({
        collection: 'visits',
        where: {
          and: [
            { visitorHash: { equals: visitorHash } },
            { isBot: { equals: false } },
            { createdAt: { greater_than_equal: todayStart } },
          ],
        },
        overrideAccess: true,
      })
      alreadySeenToday = seenCount.totalDocs > 0
    }

    await payload.create({
      collection: 'visits',
      overrideAccess: true,
      data: {
        visitorHash,
        path: cleanPath,
        locale: data.locale,
        property: data.propertyId ? (data.propertyId as any) : undefined,
        deviceType,
        browser,
        referrerHost,
        isBot,
      },
    })

    if (!isBot && !alreadySeenToday) {
      await payload.create({
        collection: 'notifications',
        overrideAccess: true,
        data: {
          kind: 'visit',
          message: `New visitor on ${cleanPath}`,
          link: '/zawa/admin/collections/visits',
          read: false,
        },
      })

      const settings = await getCachedSettings()
      if ((settings as any)?.instantVisitAlerts) {
        const recipients = parseAdminRecipients((settings as any)?.adminRecipients)
        const alertEmail = renderVisitAlertEmail({ path: cleanPath, locale: data.locale })
        await sendEmail({ to: recipients, ...alertEmail }).catch(() => {})
      }
    }

    return new NextResponse(null, { status: 204 })
  } catch {
    return new NextResponse(null, { status: 204 })
  }
}
