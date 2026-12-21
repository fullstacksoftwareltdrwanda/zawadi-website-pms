import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import AdminBlogFormClient, { type BlogFormInitialData } from './AdminBlogFormClient'

export default async function AdminBlogFormView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) {
    redirect('/zawa/admin/login')
  }

  const rawId = typeof searchParams?.id === 'string' ? searchParams.id.trim() : ''
  let initialData: BlogFormInitialData | null = null

  if (rawId) {
    const [enDoc, frDoc] = await Promise.all([
      payload
        .findByID({ collection: 'posts', id: rawId, locale: 'en', depth: 2, overrideAccess: true })
        .catch(() => null),
      payload
        .findByID({ collection: 'posts', id: rawId, locale: 'fr', depth: 0, overrideAccess: true })
        .catch(() => null),
    ])

    if (enDoc) {
      const p: any = enDoc
      const fr: any = frDoc || {}
      const coverSrc = extractMediaSources(p.cover, p.title || 'Post cover')
      const coverObj = p.cover && typeof p.cover === 'object' ? p.cover : null

      initialData = {
        id: String(p.id),
        title: typeof p.title === 'string' ? p.title : '',
        titleFr: typeof fr.title === 'string' && fr.title !== p.title ? fr.title : '',
        category: p.category || 'guides',
        authorName: p.authorName || 'ZAWADI HOMES',
        excerpt: typeof p.excerpt === 'string' ? p.excerpt : '',
        excerptFr: typeof fr.excerpt === 'string' && fr.excerpt !== p.excerpt ? fr.excerpt : '',
        content: typeof p.content === 'string' ? p.content : '',
        contentFr: typeof fr.content === 'string' && fr.content !== p.content ? fr.content : '',
        cover: coverObj
          ? {
              id: String(coverObj.id),
              alt: coverObj.alt || 'Main image',
              thumbUrl: coverSrc?.thumbUrl || `/api/private-media/${coverObj.id}`,
            }
          : null,
        gallery: Array.isArray(p.gallery)
          ? p.gallery
              .map((row: any) => {
                const ph = row?.photo
                if (!ph) return null
                const id = typeof ph === 'object' ? String(ph.id) : String(ph)
                const src = extractMediaSources(ph, 'Article photo')
                return {
                  id,
                  alt: typeof ph === 'object' && ph.alt ? String(ph.alt) : 'Photo',
                  thumbUrl: src?.thumbUrl || `/api/private-media/${id}`,
                }
              })
              .filter(Boolean)
          : [],
        youtubeUrl: p.youtubeUrl || '',
        instagramUrl: p.instagramUrl || '',
        published: Boolean(p.published),
      }
    }
  }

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
      <AdminBlogFormClient initialData={initialData} />
    </DefaultTemplate>
  )
}
