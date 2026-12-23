import React from 'react'
import { BlogFormLoader } from '@/components/control-room/content-loaders'

export const dynamic = 'force-dynamic'

export default async function ControlRoomEditBlogPage({
  searchParams,
}: {
  searchParams: Promise<{ id?: string }>
}) {
  const sp = await searchParams
  const id = typeof sp?.id === 'string' ? sp.id.trim() : ''
  return <BlogFormLoader postId={id || undefined} />
}
