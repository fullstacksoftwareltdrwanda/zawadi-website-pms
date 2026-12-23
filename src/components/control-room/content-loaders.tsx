import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import AdminDevelopmentFormClient, {
  type DevelopmentFormInitialData,
} from '@/components/admin/AdminDevelopmentFormClient'
import AdminBlogFormClient, { type BlogFormInitialData } from '@/components/admin/AdminBlogFormClient'

export async function DevelopmentFormLoader({ developmentId }: { developmentId?: string }) {
  const { payload } = await requireControlRoomUser()

  const locationsRes = await payload.find({
    collection: 'locations',
    limit: 500,
    depth: 0,
    sort: 'name',
    overrideAccess: true,
  })

  let initialData: DevelopmentFormInitialData | null = null
  if (developmentId) {
    const [enDoc, frDoc] = await Promise.all([
      payload
        .findByID({
          collection: 'developments',
          id: developmentId,
          locale: 'en',
          depth: 2,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .findByID({
          collection: 'developments',
          id: developmentId,
          locale: 'fr',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
    ])

    if (enDoc) {
      const d: any = enDoc
      const fr: any = frDoc || {}
      const relId = (v: any) => (v && typeof v === 'object' ? String(v.id ?? '') : v ? String(v) : '')
      const coverObj = d.cover && typeof d.cover === 'object' ? d.cover : null
      const coverSrc = extractMediaSources(d.cover, d.name || 'Development')

      initialData = {
        id: String(d.id),
        name: typeof d.name === 'string' ? d.name : '',
        nameFr: typeof fr.name === 'string' && fr.name !== d.name ? fr.name : '',
        description: typeof d.description === 'string' ? d.description : '',
        descriptionFr:
          typeof fr.description === 'string' && fr.description !== d.description
            ? fr.description
            : '',
        district: relId(d.district),
        sector: relId(d.sector),
        progressStage: d.progressStage || 'foundation',
        progressPercent: String(Number(d.progressPercent) || 0),
        expectedCompletion: d.expectedCompletion ? String(d.expectedCompletion).slice(0, 10) : '',
        published: Boolean(d.published),
        cover: coverObj
          ? {
              id: String(coverObj.id),
              alt: coverObj.alt || 'Cover photo',
              thumbUrl: coverSrc?.thumbUrl || `/api/private-media/${coverObj.id}`,
            }
          : null,
        updates: Array.isArray(d.updates)
          ? d.updates.map((u: any) => ({
              date: u.date ? String(u.date).slice(0, 10) : '',
              title: typeof u.title === 'string' ? u.title : '',
              body: typeof u.body === 'string' ? u.body : '',
              photos: Array.isArray(u.photos)
                ? u.photos
                    .map((row: any) => {
                      const ph = row?.photo
                      if (!ph) return null
                      const id = typeof ph === 'object' ? String(ph.id) : String(ph)
                      const src = extractMediaSources(ph, 'Progress photo')
                      return {
                        id,
                        alt: typeof ph === 'object' && ph.alt ? String(ph.alt) : 'Photo',
                        thumbUrl: src?.thumbUrl || `/api/private-media/${id}`,
                      }
                    })
                    .filter(Boolean)
                : [],
            }))
          : [],
      }
    }
  }

  const districts = locationsRes.docs
    .filter((l: any) => l.level === 'district')
    .map((l: any) => ({ id: String(l.id), name: String(l.name) }))
  const sectors = locationsRes.docs
    .filter((l: any) => l.level === 'sector')
    .map((l: any) => ({
      id: String(l.id),
      name: String(l.name),
      parentId:
        typeof l.parent === 'object' && l.parent !== null
          ? String(l.parent.id)
          : l.parent
            ? String(l.parent)
            : '',
    }))

  return (
    <AdminDevelopmentFormClient
      initialData={initialData}
      districts={districts}
      sectors={sectors}
    />
  )
}

export async function BlogFormLoader({ postId }: { postId?: string }) {
  const { payload } = await requireControlRoomUser()

  let initialData: BlogFormInitialData | null = null
  if (postId) {
    const [enDoc, frDoc] = await Promise.all([
      payload
        .findByID({ collection: 'posts', id: postId, locale: 'en', depth: 2, overrideAccess: true })
        .catch(() => null),
      payload
        .findByID({ collection: 'posts', id: postId, locale: 'fr', depth: 0, overrideAccess: true })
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

  return <AdminBlogFormClient initialData={initialData} />
}
