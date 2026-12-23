import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import AdminBlogClient from '@/components/admin/AdminBlogClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomBlogPage() {
  const { payload } = await requireControlRoomUser()

  const res = await payload.find({
    collection: 'posts',
    locale: 'en',
    sort: '-updatedAt',
    limit: 200,
    depth: 1,
    overrideAccess: true,
  })

  const items = res.docs.map((p: any) => {
    const src = extractMediaSources(p.cover, p.title || 'Post')
    return {
      id: String(p.id),
      slug: p.slug || '',
      title: typeof p.title === 'string' ? p.title : 'Untitled post',
      category: p.category || 'guides',
      authorName: p.authorName || 'ZAWADI HOMES',
      published: Boolean(p.published),
      thumbUrl:
        src?.thumbUrl ||
        (p.cover && typeof p.cover === 'object' && p.cover.id
          ? `/api/private-media/${p.cover.id}`
          : ''),
      updatedAt: p.updatedAt,
    }
  })

  return <AdminBlogClient initialItems={items} />
}
