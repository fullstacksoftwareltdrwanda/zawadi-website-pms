import React from 'react'
import { redirect } from 'next/navigation'
import type { AdminViewServerProps } from 'payload'
import { DefaultTemplate } from '@payloadcms/next/templates'
import { extractMediaSources } from '@/lib/media-utils'
import AdminPropertyFormClient, {
  type PropertyFormInitialData,
} from './AdminPropertyFormClient'

export default async function AdminPropertyFormView({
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

  const [locationsRes, featuresRes, devsRes, teamRes, ownersRes] = await Promise.all([
    payload.find({
      collection: 'locations',
      limit: 500,
      depth: 0,
      sort: 'name',
      overrideAccess: true,
    }),
    payload.find({
      collection: 'features',
      locale: 'en',
      limit: 200,
      depth: 0,
      sort: 'sort,name',
      overrideAccess: true,
    }),
    payload.find({
      collection: 'developments',
      locale: 'en',
      limit: 100,
      depth: 0,
      sort: 'name',
      overrideAccess: true,
    }),
    payload.find({
      collection: 'team-members',
      locale: 'en',
      limit: 100,
      depth: 0,
      sort: 'sort,name',
      overrideAccess: true,
    }),
    payload.find({
      collection: 'owners',
      limit: 100,
      depth: 0,
      sort: 'name',
      overrideAccess: true,
    }),
  ])

  let initialData: PropertyFormInitialData | null = null

  if (rawId) {
    const [enDoc, frDoc] = await Promise.all([
      payload
        .findByID({
          collection: 'properties',
          id: rawId,
          locale: 'en',
          depth: 2,
          overrideAccess: true,
        })
        .catch(() => null),
      payload
        .findByID({
          collection: 'properties',
          id: rawId,
          locale: 'fr',
          depth: 0,
          overrideAccess: true,
        })
        .catch(() => null),
    ])

    if (enDoc) {
      const p: any = enDoc
      const fr: any = frDoc || {}
      const relId = (v: any) =>
        v && typeof v === 'object' ? String(v.id ?? '') : v ? String(v) : ''

      const gallery = Array.isArray(p.gallery)
        ? p.gallery
            .map((row: any) => {
              const photo = row?.photo
              if (!photo) return null
              const id = typeof photo === 'object' ? String(photo.id) : String(photo)
              const src = extractMediaSources(photo, p.title || 'Property photo')
              return {
                id,
                alt: typeof photo === 'object' && photo.alt ? String(photo.alt) : 'Photo',
                thumbUrl: src?.thumbUrl || `/api/private-media/${id}`,
              }
            })
            .filter(Boolean)
        : []

      initialData = {
        id: String(p.id),
        reference: p.reference || '',
        slug: p.slug || '',
        title: typeof p.title === 'string' ? p.title : '',
        titleFr: typeof fr.title === 'string' && fr.title !== p.title ? fr.title : '',
        category: p.category || 'residential',
        listingCategory: p.listingCategory || 'sale',
        propertyType: p.propertyType || 'house',
        status: p.status || 'available',
        published: Boolean(p.published),
        featured: Boolean(p.featured),
        price: typeof p.price === 'number' ? String(p.price) : '',
        currency: p.currency || 'RWF',
        pricePeriod: p.pricePeriod || 'total',
        visitFee: p.visitFee !== undefined && p.visitFee !== null ? String(p.visitFee) : '0',
        bookingFee:
          p.bookingFee !== undefined && p.bookingFee !== null ? String(p.bookingFee) : '0',
        feeCurrency: p.feeCurrency || 'RWF',
        locationText: p.locationText || '',
        district: relId(p.district),
        sector: relId(p.sector),
        bedrooms: p.bedrooms !== null && p.bedrooms !== undefined ? String(p.bedrooms) : '',
        bathrooms: p.bathrooms !== null && p.bathrooms !== undefined ? String(p.bathrooms) : '',
        parkingSpaces:
          p.parkingSpaces !== null && p.parkingSpaces !== undefined ? String(p.parkingSpaces) : '',
        buildSizeSqm:
          p.buildSizeSqm !== null && p.buildSizeSqm !== undefined ? String(p.buildSizeSqm) : '',
        plotSizeSqm:
          p.plotSizeSqm !== null && p.plotSizeSqm !== undefined ? String(p.plotSizeSqm) : '',
        floors: p.floors !== null && p.floors !== undefined ? String(p.floors) : '',
        yearBuilt: p.yearBuilt !== null && p.yearBuilt !== undefined ? String(p.yearBuilt) : '',
        furnished: p.furnished || '',
        views: p.views || '',
        zoning: p.zoning || '',
        proximity: typeof p.proximity === 'string' ? p.proximity : '',
        proximityFr:
          typeof fr.proximity === 'string' && fr.proximity !== p.proximity ? fr.proximity : '',
        description: typeof p.description === 'string' ? p.description : '',
        descriptionFr:
          typeof fr.description === 'string' && fr.description !== p.description
            ? fr.description
            : '',
        development: relId(p.development),
        agent: relId(p.agent),
        owner: relId(p.owner),
        features: Array.isArray(p.features) ? p.features.map(relId).filter(Boolean) : [],
        gallery: gallery as Array<{ id: string; alt: string; thumbUrl: string }>,
        virtualTourUrl: p.virtualTourUrl || '',
        instagramUrl: p.instagramUrl || '',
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

  const featureOptions = featuresRes.docs.map((f: any) => ({
    id: String(f.id),
    name: typeof f.name === 'string' ? f.name : f.slug,
    kind: (f.kind || 'feature') as 'feature' | 'amenity' | 'ideal_for',
  }))

  const developments = devsRes.docs.map((d: any) => ({
    id: String(d.id),
    name: typeof d.name === 'string' ? d.name : d.slug,
  }))

  const agents = teamRes.docs.map((t: any) => ({
    id: String(t.id),
    name: String(t.name),
  }))

  const owners = ownersRes.docs.map((o: any) => ({
    id: String(o.id),
    name: String(o.name),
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
      <AdminPropertyFormClient
        initialData={initialData}
        districts={districts}
        sectors={sectors}
        featureOptions={featureOptions}
        developments={developments}
        agents={agents}
        owners={owners}
      />
    </DefaultTemplate>
  )
}
