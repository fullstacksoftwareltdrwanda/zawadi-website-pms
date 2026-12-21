import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { guardPublicPost } from '@/lib/request-guard'
import { intentSchema } from '@/lib/validators'
import { parseDeviceType } from '@/lib/visits'
import { formatLocationText } from '@/lib/locations'
import {
  buildWhatsAppUrl,
  DEFAULT_BOOKING_TEMPLATE_EN,
  DEFAULT_BOOKING_TEMPLATE_FR,
  DEFAULT_VISIT_TEMPLATE_EN,
  DEFAULT_VISIT_TEMPLATE_FR,
} from '@/lib/whatsapp'
import { parseAdminRecipients, sendEmail } from '@/lib/email'
import { renderIntentAlertEmail } from '@/emails'

export async function POST(req: NextRequest) {
  const guard = await guardPublicPost(req, intentSchema)
  if (!guard.ok) return guard.response

  try {
    const { data, userAgent } = guard
    const payload = await getPayload({ config })

    const property = await payload
      .findByID({
        collection: 'properties',
        id: data.propertyId,
        depth: 1,
        locale: data.locale,
        fallbackLocale: 'en',
        overrideAccess: true,
      })
      .catch(() => null)

    if (!property || !property.published || property.status === 'inactive') {
      return NextResponse.json({ error: 'Property not found.' }, { status: 404 })
    }

    const settings = await payload.findGlobal({ slug: 'settings', overrideAccess: true })
    const waNumber = (settings as any)?.whatsappNumber || '250788211515'

    const propTitle =
      typeof property.title === 'string'
        ? property.title
        : (property.title as any)?.[data.locale] || (property.title as any)?.en || property.reference

    const locationStr = formatLocationText(property.district, property.sector)

    const template =
      data.type === 'visit'
        ? data.locale === 'fr'
          ? (settings as any)?.visitTemplateFr || DEFAULT_VISIT_TEMPLATE_FR
          : (settings as any)?.visitTemplateEn || DEFAULT_VISIT_TEMPLATE_EN
        : data.locale === 'fr'
          ? (settings as any)?.bookingTemplateFr || DEFAULT_BOOKING_TEMPLATE_FR
          : (settings as any)?.bookingTemplateEn || DEFAULT_BOOKING_TEMPLATE_EN

    const propRef = property.reference || `ZH-${property.id}`
    const whatsappUrl = buildWhatsAppUrl(waNumber, template, {
      reference: propRef,
      title: propTitle,
      location: locationStr,
    })

    const feeSnapshot =
      data.type === 'visit' ? property.visitFee || 0 : property.bookingFee || 0
    const feeCurrency = property.feeCurrency || 'RWF'
    const deviceType = parseDeviceType(userAgent)

    const intentDoc = await payload.create({
      collection: 'intents',
      overrideAccess: true,
      data: {
        type: data.type,
        property: property.id,
        referenceSnapshot: propRef,
        titleSnapshot: propTitle,
        locationSnapshot: locationStr,
        feeSnapshot,
        feeCurrency,
        locale: data.locale,
        deviceType,
        status: 'new',
      },
    })

    await payload.create({
      collection: 'notifications',
      overrideAccess: true,
      data: {
        kind: 'intent',
        message:
          data.type === 'booking'
            ? `New booking request on WhatsApp: ${property.reference}`
            : `New visit request on WhatsApp: ${property.reference}`,
        link: `/zawa/admin/collections/intents/${intentDoc.id}`,
        read: false,
      },
    })

    const recipients = parseAdminRecipients((settings as any)?.adminRecipients)
    const alertEmail = renderIntentAlertEmail({
      type: data.type,
      reference: propRef,
      title: propTitle,
      location: locationStr,
      feeAmount: feeSnapshot,
      feeCurrency,
      locale: data.locale,
      deviceType,
      intentId: intentDoc.id,
    })
    await sendEmail({ to: recipients, ...alertEmail }).catch((err) =>
      console.error('[INTENT_ALERT_EMAIL_ERROR]', err)
    )

    return NextResponse.json({ whatsappUrl }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json({ error: err.message || 'Unable to log request.' }, { status: 500 })
  }
}
