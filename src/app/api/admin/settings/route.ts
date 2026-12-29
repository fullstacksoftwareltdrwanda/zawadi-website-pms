import { NextRequest, NextResponse } from 'next/server'
import { getPayload } from 'payload'
import config from '@payload-config'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const settings = await auth.payload.findGlobal({
      slug: 'settings',
      overrideAccess: true,
    })
    return NextResponse.json({
      settings,
      account: {
        id: auth.user.id,
        name: auth.user.name || '',
        email: auth.user.email || '',
        mustChangePassword: Boolean((auth.user as any).mustChangePassword),
      },
    })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not load settings.') },
      { status: 500 }
    )
  }
}

export async function PATCH(req: NextRequest) {
  // Allow authenticated user to change password even when mustChangePassword is true
  const payload = await getPayload({ config })
  const { user } = await payload.auth({ headers: req.headers })
  if (!user) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 })
  }

  try {
    const body = await req.json()

    if (body?.action === 'changePassword') {
      const currentPassword = typeof body.currentPassword === 'string' ? body.currentPassword : ''
      const newPassword = typeof body.newPassword === 'string' ? body.newPassword : ''
      const confirmPassword = typeof body.confirmPassword === 'string' ? body.confirmPassword : ''

      if (!currentPassword) {
        return NextResponse.json({ error: 'Enter your current password.' }, { status: 400 })
      }
      if (newPassword.length < 8) {
        return NextResponse.json(
          { error: 'New password must be at least 8 characters long.' },
          { status: 400 }
        )
      }
      if (newPassword !== confirmPassword) {
        return NextResponse.json({ error: 'New passwords do not match.' }, { status: 400 })
      }

      // Verify current password via Payload login
      try {
        await payload.login({
          collection: 'users',
          data: {
            email: user.email,
            password: currentPassword,
          },
          overrideAccess: true,
        })
      } catch {
        return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 })
      }

      await payload.update({
        collection: 'users',
        id: user.id,
        user,
        overrideAccess: true,
        data: {
          password: newPassword,
          mustChangePassword: false,
        } as any,
      })

      return NextResponse.json({ updated: true, message: 'Password updated successfully.' })
    }

    // All other updates require mustChangePassword to be cleared
    if ((user as any).mustChangePassword) {
      return NextResponse.json(
        { error: 'Please change your password before updating settings.' },
        { status: 403 }
      )
    }

    if (body?.action === 'updateAccount') {
      const name = typeof body.name === 'string' ? body.name.trim() : ''
      const email = typeof body.email === 'string' ? body.email.trim() : ''
      if (!name || !email) {
        return NextResponse.json({ error: 'Name and email are required.' }, { status: 400 })
      }
      await payload.update({
        collection: 'users',
        id: user.id,
        user,
        overrideAccess: true,
        data: { name, email } as any,
      })
      return NextResponse.json({ updated: true })
    }

    const allowed: Record<string, any> = {}
    const strFields = [
      'name',
      'email',
      'callNumber',
      'whatsappNumber',
      'addressText',
      'taglineEn',
      'taglineFr',
      'instagramUrl',
      'tiktokUrl',
      'heroVideoUrl',
      'adminRecipients',
      'visitTemplateEn',
      'visitTemplateFr',
      'bookingTemplateEn',
      'bookingTemplateFr',
    ]
    for (const key of strFields) {
      if (typeof body?.[key] === 'string') {
        allowed[key] = body[key].trim()
      }
    }
    if (body?.whatsappNumber) {
      allowed.whatsappNumber = String(body.whatsappNumber).replace(/[^\d]/g, '')
    }
    if (body?.rwfPerUsd !== undefined) {
      const n = Number(body.rwfPerUsd)
      if (!Number.isFinite(n) || n < 1) {
        return NextResponse.json({ error: 'USD exchange rate must be a positive number.' }, { status: 400 })
      }
      allowed.rwfPerUsd = Math.round(n)
    }
    if (body?.defaultVisitFee !== undefined) {
      const n = Number(body.defaultVisitFee)
      allowed.defaultVisitFee = Number.isFinite(n) && n >= 0 ? Math.round(n) : 0
    }
    if (typeof body?.watermarkEnabled === 'boolean') {
      allowed.watermarkEnabled = body.watermarkEnabled
    }
    if (body?.watermarkPosition === 'bottom-left' || body?.watermarkPosition === 'bottom-right') {
      allowed.watermarkPosition = body.watermarkPosition
    }
    if (body?.watermarkWidthPercent !== undefined) {
      const n = Number(body.watermarkWidthPercent)
      if (Number.isFinite(n)) {
        allowed.watermarkWidthPercent = Math.min(40, Math.max(10, Math.round(n)))
      }
    }
    if (typeof body?.instantVisitAlerts === 'boolean') {
      allowed.instantVisitAlerts = body.instantVisitAlerts
    }
    if (typeof body?.dailyDigestEnabled === 'boolean') {
      allowed.dailyDigestEnabled = body.dailyDigestEnabled
    }

    const updated = await payload.updateGlobal({
      slug: 'settings',
      user,
      overrideAccess: true,
      data: allowed as any,
    })

    return NextResponse.json({ settings: updated })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not save settings.') },
      { status: 400 }
    )
  }
}
