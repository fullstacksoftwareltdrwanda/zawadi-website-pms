import React from 'react'
import { redirect } from 'next/navigation'
import { getControlRoomSession } from '@/lib/control-room-auth'
import LoginClient from '@/components/control-room/LoginClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomLoginPage() {
  const { user } = await getControlRoomSession()
  if (user) {
    if ((user as any).mustChangePassword) {
      redirect('/zawa/admin/settings?forcePassword=1')
    }
    redirect('/zawa/admin')
  }
  return <LoginClient />
}
