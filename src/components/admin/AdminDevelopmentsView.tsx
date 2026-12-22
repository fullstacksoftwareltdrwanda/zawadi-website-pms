import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import { formatLocationText } from '@/lib/locations'
import AdminDevelopmentsClient from './AdminDevelopmentsClient'

export default async function AdminDevelopmentsView({
  initPageResult,
  params,
  searchParams,
}: AdminViewServerProps) {
  const user = initPageResult?.req?.user
  const payload = initPageResult?.req?.payload
  if (!user || !payload) redirect('/zawa/admin/login')

  const res = await payload.find({
    collection: 'developments',
    locale: 'en',
    sort: '-updatedAt',
    limit: 100,
    depth: 1,
    overrideAccess: true,
  })

  const items = res.docs.map((d: any) => {
    const src = extractMediaSources(d.cover, d.name || 'Development')
    return {
      id: String(d.id),
      slug: d.slug || '',
      name: typeof d.name === 'string' ? d.name : 'Untitled development',
      location: formatLocationText(d.district, d.sector),
      progressStage: d.progressStage || 'foundation',
      progressPercent: Number(d.progressPercent) || 0,
      published: Boolean(d.published),
      thumbUrl:
        src?.thumbUrl ||
        (d.cover && typeof d.cover === 'object' && d.cover.id
          ? `/api/private-media/${d.cover.id}`
          : ''),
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
      <AdminDevelopmentsClient initialItems={items} />
    </DefaultTemplate>
  )
}
