import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import AdminDevelopmentFormClient, {
  type DevelopmentFormInitialData,
} from './AdminDevelopmentFormClient'

export default async function AdminDevelopmentFormView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) redirect('/zawa/admin/login')

  const rawId = typeof searchParams?.id === 'string' ? searchParams.id.trim() : ''
  const locationsRes = await payload.find({
    collection: 'locations',
    limit: 500,
    depth: 0,
    sort: 'name',
    overrideAccess: true,
  })

  let initialData: DevelopmentFormInitialData | null = null
  if (rawId) {
    const [enDoc, frDoc] = await Promise.all([
      payload
        .findByID({ collection: 'developments', id: rawId, locale: 'en', depth: 2, overrideAccess: true })
        .catch(() => null),
      payload
        .findByID({ collection: 'developments', id: rawId, locale: 'fr', depth: 0, overrideAccess: true })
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
      <AdminDevelopmentFormClient
        initialData={initialData}
        districts={districts}
        sectors={sectors}
      />
    </DefaultTemplate>
  )
}
