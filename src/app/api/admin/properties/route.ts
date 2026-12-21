import { NextRequest, NextResponse } from 'next/server'
import { requireAdminApi, extractErrorMessage } from '@/lib/admin-auth'
import { extractMediaSources } from '@/lib/media-utils'
import { formatLocationText } from '@/lib/locations'

function normalizeId(val: unknown): number | string | null {
  if (val === undefined || val === null || val === '') return null
  if (typeof val === 'number') return Number.isFinite(val) ? val : null
  const s = String(val).trim()
  if (!s) return null
  return /^\d+$/.test(s) ? Number(s) : s
}

function normalizeGallery(ids: unknown): Array<{ photo: number | string }> | undefined {
  if (!Array.isArray(ids)) return undefined
  return ids
    .map((item) => {
      if (item && typeof item === 'object' && 'photo' in item) return normalizeId((item as any).photo)
      return normalizeId(item)
    })
    .filter((id): id is number | string => id !== null)
    .map((photo) => ({ photo }))
}

function serializePropertyPayload(body: any) {
  const data: Record<string, any> = {}
  if (typeof body.title === 'string') data.title = body.title.trim()
  if (typeof body.description === 'string') data.description = body.description
  if (typeof body.category === 'string') data.category = body.category
  if (typeof body.listingCategory === 'string') data.listingCategory = body.listingCategory
  if (typeof body.propertyType === 'string') data.propertyType = body.propertyType
  if (body.price !== undefined) data.price = body.price === '' || body.price === null ? 0 : Number(body.price)
  if (typeof body.currency === 'string') data.currency = body.currency
  if (typeof body.pricePeriod === 'string') data.pricePeriod = body.pricePeriod
  if (body.visitFee !== undefined) data.visitFee = body.visitFee === '' ? 0 : Number(body.visitFee)
  if (body.bookingFee !== undefined) data.bookingFee = body.bookingFee === '' ? 0 : Number(body.bookingFee)
  if (typeof body.feeCurrency === 'string') data.feeCurrency = body.feeCurrency
  if (typeof body.status === 'string') data.status = body.status
  if (typeof body.published === 'boolean') data.published = body.published
  if (typeof body.featured === 'boolean') data.featured = body.featured
  if (typeof body.locationText === 'string') data.locationText = body.locationText.trim()
  if ('district' in body) data.district = normalizeId(body.district)
  if ('sector' in body) data.sector = normalizeId(body.sector)
  if ('development' in body) data.development = normalizeId(body.development)
  if ('agent' in body) data.agent = normalizeId(body.agent)
  if ('owner' in body) data.owner = normalizeId(body.owner)
  if (body.bedrooms !== undefined) data.bedrooms = body.bedrooms === '' || body.bedrooms === null ? null : Number(body.bedrooms)
  if (body.bathrooms !== undefined) data.bathrooms = body.bathrooms === '' || body.bathrooms === null ? null : Number(body.bathrooms)
  if (body.parkingSpaces !== undefined) data.parkingSpaces = body.parkingSpaces === '' || body.parkingSpaces === null ? null : Number(body.parkingSpaces)
  if (body.plotSizeSqm !== undefined) data.plotSizeSqm = body.plotSizeSqm === '' || body.plotSizeSqm === null ? null : Number(body.plotSizeSqm)
  if (body.buildSizeSqm !== undefined) data.buildSizeSqm = body.buildSizeSqm === '' || body.buildSizeSqm === null ? null : Number(body.buildSizeSqm)
  if (body.floors !== undefined) data.floors = body.floors === '' || body.floors === null ? null : Number(body.floors)
  if (body.yearBuilt !== undefined) data.yearBuilt = body.yearBuilt === '' || body.yearBuilt === null ? null : Number(body.yearBuilt)
  if (typeof body.furnished === 'string') data.furnished = body.furnished || null
  if (typeof body.views === 'string') data.views = body.views.trim()
  if (typeof body.zoning === 'string') data.zoning = body.zoning.trim()
  if (typeof body.proximity === 'string') data.proximity = body.proximity.trim()
  if (typeof body.virtualTourUrl === 'string') data.virtualTourUrl = body.virtualTourUrl.trim()
  if (typeof body.instagramUrl === 'string') data.instagramUrl = body.instagramUrl.trim()
  if (Array.isArray(body.features)) {
    data.features = body.features.map((f: any) => normalizeId(f)).filter((f: any) => f !== null)
  }
  const gallery = normalizeGallery(body.galleryIds ?? body.gallery)
  if (gallery !== undefined) {
    data.gallery = gallery
  }
  return data
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  const { searchParams } = req.nextUrl
  const q = (searchParams.get('q') || '').trim()
  const status = (searchParams.get('status') || '').trim()
  const published = searchParams.get('published')

  const conditions: any[] = []
  if (published === 'true') conditions.push({ published: { equals: true } })
  if (published === 'false') conditions.push({ published: { equals: false } })
  if (status && status !== 'all') conditions.push({ status: { equals: status } })
  if (q) {
    conditions.push({
      or: [
        { title: { contains: q } },
        { reference: { contains: q.toUpperCase() } },
        { locationText: { contains: q } },
      ],
    })
  }

  const res = await auth.payload.find({
    collection: 'properties',
    locale: 'en',
    sort: '-updatedAt',
    limit: 200,
    depth: 1,
    overrideAccess: true,
    where: conditions.length > 0 ? { and: conditions } : undefined,
  })

  const items = res.docs.map((p: any) => {
    const coverPhoto = Array.isArray(p.gallery) ? p.gallery[0]?.photo : null
    const src = extractMediaSources(coverPhoto, p.title || p.reference)
    return {
      id: p.id,
      reference: p.reference || '',
      slug: p.slug || '',
      title: typeof p.title === 'string' ? p.title : p.reference || 'Untitled property',
      category: p.category || 'residential',
      listingCategory: p.listingCategory || 'sale',
      propertyType: p.propertyType || 'house',
      status: p.status || 'available',
      published: Boolean(p.published),
      featured: Boolean(p.featured),
      price: p.price ?? 0,
      currency: p.currency || 'RWF',
      pricePeriod: p.pricePeriod || 'total',
      location: p.locationText || formatLocationText(p.district, p.sector),
      thumbUrl: src?.thumbUrl || (coverPhoto?.id ? `/api/private-media/${coverPhoto.id}` : ''),
      updatedAt: p.updatedAt,
    }
  })

  return NextResponse.json({ items, totalDocs: res.totalDocs })
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApi(req)
  if (!auth.ok) return auth.response

  try {
    const body = await req.json()
    if (!body?.title || !String(body.title).trim()) {
      return NextResponse.json({ error: 'Property title is required.' }, { status: 400 })
    }

    const data = serializePropertyPayload(body)
    const created = await auth.payload.create({
      collection: 'properties',
      locale: 'en',
      user: auth.user,
      overrideAccess: true,
      data: data as any,
    })

    // Save optional French translation cleanly
    const frUpdate: Record<string, any> = {}
    if (typeof body.titleFr === 'string' && body.titleFr.trim()) frUpdate.title = body.titleFr.trim()
    if (typeof body.descriptionFr === 'string' && body.descriptionFr.trim()) frUpdate.description = body.descriptionFr
    if (typeof body.proximityFr === 'string' && body.proximityFr.trim()) frUpdate.proximity = body.proximityFr.trim()
    if (Object.keys(frUpdate).length > 0) {
      await auth.payload.update({
        collection: 'properties',
        id: created.id,
        locale: 'fr',
        user: auth.user,
        overrideAccess: true,
        context: { skipAudit: true },
        data: frUpdate as any,
      })
    }

    return NextResponse.json({ id: created.id, item: created }, { status: 201 })
  } catch (err: any) {
    return NextResponse.json(
      { error: extractErrorMessage(err, 'Could not save property.') },
      { status: 400 }
    )
  }
}
