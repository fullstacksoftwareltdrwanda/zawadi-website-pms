import React from 'react'
import { PropertyFormLoader } from '@/components/control-room/loaders'

export const dynamic = 'force-dynamic'

export default async function ControlRoomEditPropertyPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const sp = await searchParams
  const id = typeof sp?.id === 'string' ? sp.id.trim() : ''
  return <PropertyFormLoader propertyId={id || undefined} />
}
