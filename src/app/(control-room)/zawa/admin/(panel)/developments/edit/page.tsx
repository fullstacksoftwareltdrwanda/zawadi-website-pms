import React from 'react'
import { DevelopmentFormLoader } from '@/components/control-room/content-loaders'

export const dynamic = 'force-dynamic'

export default async function ControlRoomEditDevelopmentPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const sp = await searchParams
  const id = typeof sp?.id === 'string' ? sp.id.trim() : ''
  return <DevelopmentFormLoader developmentId={id || undefined} />
}
