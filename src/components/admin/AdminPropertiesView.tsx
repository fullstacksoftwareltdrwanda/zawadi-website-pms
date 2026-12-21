import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import { formatLocationText } from '@/lib/locations'
import AdminPropertiesClient from './AdminPropertiesClient'

export default async function AdminPropertiesView({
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
    collection: 'properties',
    locale: 'en',
    sort: '-updatedAt',
    limit: 200,
    depth: 1,
    overrideAccess: true,
  })

  const items = res.docs.map((p: any) => {
    const coverPhoto = Array.isArray(p.gallery) ? p.gallery[0]?.photo : null
    const src = extractMediaSources(coverPhoto, p.title || p.reference)
    return {
      id: String(p.id),
      reference: p.reference || '',
      slug: p.slug || '',
      title: typeof p.title === 'string' ? p.title : p.reference || 'Untitled property',
      category: p.category || 'residential',
      listingCategory: p.listingCategory || 'sale',
      propertyType: p.propertyType || 'house',
      status: p.status || 'available',
      published: Boolean(p.published),
      featured: Boolean(p.featured),
      price: typeof p.price === 'number' ? p.price : 0,
      currency: p.currency || 'RWF',
      pricePeriod: p.pricePeriod || 'total',
      location: p.locationText || formatLocationText(p.district, p.sector),
      thumbUrl:
        src?.thumbUrl ||
        (coverPhoto && typeof coverPhoto === 'object' && coverPhoto.id
          ? `/api/private-media/${coverPhoto.id}`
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
      <AdminPropertiesClient initialItems={items} />
    </DefaultTemplate>
  )
}
