import React from 'react'
import { requireControlRoomUser } from '@/lib/control-room-auth'
import { extractMediaSources } from '@/lib/media-utils'
import { formatLocationText } from '@/lib/locations'
import AdminPropertiesClient from '@/components/admin/AdminPropertiesClient'

export const dynamic = 'force-dynamic'

export default async function ControlRoomPropertiesPage() {
  const { payload } = await requireControlRoomUser()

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

  return <AdminPropertiesClient initialItems={items} />
}
