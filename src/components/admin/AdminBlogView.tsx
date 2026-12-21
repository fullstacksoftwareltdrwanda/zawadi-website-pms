import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import AdminBlogClient from './AdminBlogClient'

export default async function AdminBlogView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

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

  return (
    <DefaultTemplate
      i18n={initPageResult.req.i18n}
      locale={initPageResult.locale}
      params={params}
      payload={payload}
      permissions={initPageResult.permissions}
      searchParams={searchParams}
      user={user}
      viewActions={payload.config.admin?.components?.actions}
      visibleEntities={initPageResult.visibleEntities}
    >
      <AdminBlogClient initialItems={items} />
    </DefaultTemplate>
  )
}
