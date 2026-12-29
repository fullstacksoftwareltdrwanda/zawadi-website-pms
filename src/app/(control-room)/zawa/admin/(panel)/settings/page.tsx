import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import SettingsClient from '@/components/control-room/SettingsClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomSettingsPage({
  searchParams,
}: {
  searchParams: Promise<{ forcePassword?: string }>
}) {
  const { payload, user } = await requireControlRoomUser({ allowPasswordChange: true })
  const sp = await searchParams

  const s: any = await payload.findGlobal({
    slug: 'settings',
    overrideAccess: true,
  })

  return (
    <SettingsClient
      forcePasswordBanner={sp?.forcePassword === '1'}
      initialData={{
        name: String(s?.name || 'ZAWADI HOMES'),
        email: String(s?.email || 'info@zawa.rw'),
        callNumber: String(s?.callNumber || '+250 788 211 515'),
        whatsappNumber: String(s?.whatsappNumber || '250788211515'),
        addressText: String(s?.addressText || 'Kigali, Rwanda'),
        taglineEn: String(s?.taglineEn || 'Beyond Property. Building Legacy.'),
        taglineFr: String(s?.taglineFr || 'Au-delà de la propriété. Bâtir un héritage.'),
        instagramUrl: String(s?.instagramUrl || ''),
        tiktokUrl: String(s?.tiktokUrl || ''),
        heroVideoUrl: String(s?.heroVideoUrl || ''),
        rwfPerUsd: Number(s?.rwfPerUsd) || 1400,
        defaultVisitFee: Number(s?.defaultVisitFee) || 0,
        watermarkEnabled: s?.watermarkEnabled !== false,
        watermarkPosition: s?.watermarkPosition === 'bottom-right' ? 'bottom-right' : 'bottom-left',
        watermarkWidthPercent: Number(s?.watermarkWidthPercent) || 22,
        adminRecipients: String(s?.adminRecipients || 'info@zawa.rw'),
        instantVisitAlerts: Boolean(s?.instantVisitAlerts),
        dailyDigestEnabled: s?.dailyDigestEnabled !== false,
        accountName: String((user as any)?.name || ''),
        accountEmail: String(user?.email || ''),
        mustChangePassword: Boolean((user as any)?.mustChangePassword),
      }}
    />
  )
}
