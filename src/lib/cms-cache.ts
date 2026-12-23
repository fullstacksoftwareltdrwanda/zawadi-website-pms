import { cache } from 'react'
import { unstable_cache } from 'next/cache'
import { getPayload } from 'payload'
import config from '@payload-config'
import { buildPropertySearchWhere } from '@/lib/property-search'
import { formatLocationText } from '@/lib/locations'
import { extractMediaSources } from '@/lib/media-utils'
import { CACHE_TAGS, safeRevalidateTags } from '@/lib/cache-tags'
import type { MapPinItem } from '@/components/site/MapView'

export { CACHE_TAGS, safeRevalidateTags }

const DEFAULT_REVALIDATE_SEC = 300

const fetchSettingsUncached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'settings',
      overrideAccess: true,
    })
  },
  ['cms-settings'],
  { tags: [CACHE_TAGS.settings], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedSettings = cache(async (): Promise<any | null> => {
  try {
    return await fetchSettingsUncached()
  } catch {
    return null
  }
})

const fetchNavigationUncached = unstable_cache(
  async (locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    return payload.findGlobal({
      slug: 'navigation',
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })
  },
  ['cms-navigation'],
  { tags: [CACHE_TAGS.navigation, CACHE_TAGS.pages], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedNavigation = cache(async (locale: 'en' | 'fr'): Promise<any | null> => {
  try {
    return await fetchNavigationUncached(locale)
  } catch {
    return null
  }
})

const fetchPublishedPageUncached = unstable_cache(
  async (slugsKey: string, locale: 'en' | 'fr') => {
    const slugs = slugsKey.split('|').filter(Boolean)
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'pages',
      where: {
        and: [{ slug: { in: slugs } }, { _status: { equals: 'published' } }],
      },
      depth: 2,
      limit: 1,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs[0] || null
  },
  ['cms-published-page'],
  { tags: [CACHE_TAGS.pages], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedPublishedPage = cache(
  async (slugs: string[], locale: 'en' | 'fr'): Promise<any | null> => {
    try {
      return await fetchPublishedPageUncached(slugs.join('|'), locale)
    } catch {
      return null
    }
  }
)

const fetchDistrictsUncached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'locations',
      where: { level: { equals: 'district' } },
      sort: 'name',
      limit: 50,
      depth: 0,
    })
    return res.docs
  },
  ['cms-districts'],
  { tags: [CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedDistricts = cache(async (): Promise<any[]> => {
  try {
    return await fetchDistrictsUncached()
  } catch {
    return []
  }
})

const fetchLocationsQueryUncached = unstable_cache(
  async (parent: string, level: string) => {
    const payload = await getPayload({ config })
    const conditions: any[] = []

    if (level && ['province', 'district', 'sector'].includes(level)) {
      conditions.push({ level: { equals: level } })
    }

    if (parent && parent !== 'all') {
      let parentId: string | number | null = /^\d+$/.test(parent) ? Number(parent) : null
      if (parentId === null) {
        const found = await payload.find({
          collection: 'locations',
          where: { slug: { equals: parent } },
          limit: 1,
          depth: 0,
          overrideAccess: true,
        })
        parentId = found.docs[0]?.id ?? null
      }

      if (parentId === null) {
        return []
      }
      conditions.push({ parent: { equals: parentId } })
    }

    const res = await payload.find({
      collection: 'locations',
      where: conditions.length > 0 ? { and: conditions } : undefined,
      sort: 'name',
      limit: 500,
      depth: 0,
    })
    return res.docs
  },
  ['cms-locations-query'],
  { tags: [CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedLocations = cache(async (parent: string, level: string): Promise<any[]> => {
  return fetchLocationsQueryUncached(parent, level)
})

const fetchFeaturedPropertiesUncached = unstable_cache(
  async (locale: 'en' | 'fr', limit: number, sort: string) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'properties',
      where: {
        and: [
          { published: { equals: true } },
          { status: { in: ['available', 'reserved', 'under_construction'] } },
        ],
      },
      sort,
      limit,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-featured-properties'],
  {
    tags: [CACHE_TAGS.properties, CACHE_TAGS.locations],
    revalidate: DEFAULT_REVALIDATE_SEC,
  }
)

export const getCachedFeaturedProperties = cache(
  async (
    locale: 'en' | 'fr',
    limit: number = 6,
    sort: string = '-featured,-createdAt'
  ): Promise<any[]> => {
    try {
      return await fetchFeaturedPropertiesUncached(locale, limit, sort)
    } catch {
      return []
    }
  }
)

const fetchPropertyBySlugUncached = unstable_cache(
  async (slug: string, locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'properties',
      where: {
        and: [
          { slug: { equals: slug } },
          { published: { equals: true } },
          { status: { not_equals: 'inactive' } },
        ],
      },
      depth: 2,
      limit: 1,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs[0] || null
  },
  ['cms-property-by-slug'],
  {
    tags: [CACHE_TAGS.properties, CACHE_TAGS.locations, CACHE_TAGS.developments],
    revalidate: DEFAULT_REVALIDATE_SEC,
  }
)

export const getCachedPropertyBySlug = cache(
  async (slug: string, locale: 'en' | 'fr'): Promise<any | null> => {
    try {
      return await fetchPropertyBySlugUncached(slug, locale)
    } catch {
      return null
    }
  }
)

const fetchSimilarPropertiesUncached = unstable_cache(
  async (
    listingCategory: string,
    propertyType: string,
    excludeId: string,
    locale: 'en' | 'fr'
  ) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'properties',
      where: {
        and: [
          { published: { equals: true } },
          { status: { in: ['available', 'reserved', 'under_construction'] } },
          { listingCategory: { equals: listingCategory } },
          { propertyType: { equals: propertyType } },
          { id: { not_equals: excludeId } },
        ],
      },
      limit: 3,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-similar-properties'],
  { tags: [CACHE_TAGS.properties, CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedSimilarProperties = cache(
  async (
    listingCategory: string,
    propertyType: string,
    excludeId: string | number,
    locale: 'en' | 'fr'
  ): Promise<any[]> => {
    try {
      return await fetchSimilarPropertiesUncached(
        listingCategory,
        propertyType,
        String(excludeId),
        locale
      )
    } catch {
      return []
    }
  }
)

const fetchPropertiesSearchUncached = unstable_cache(
  async (
    locale: 'en' | 'fr',
    category: string,
    type: string,
    district: string,
    sector: string,
    maxPriceRwf: string,
    status: string,
    beds: string,
    baths: string,
    refCode: string,
    sortParam: string,
    page: number,
    limit: number
  ) => {
    const payload = await getPayload({ config })
    const urlParams = new URLSearchParams()
    if (category) urlParams.set('category', category)
    if (type) urlParams.set('type', type)
    if (district) urlParams.set('district', district)
    if (sector) urlParams.set('sector', sector)
    if (maxPriceRwf) urlParams.set('maxPriceRwf', maxPriceRwf)
    if (status) urlParams.set('status', status)
    if (beds) urlParams.set('beds', beds)
    if (baths) urlParams.set('baths', baths)
    if (refCode) urlParams.set('ref', refCode)

    let sort = '-featured,-createdAt'
    if (sortParam === 'newest') sort = '-createdAt'
    else if (sortParam === 'price_asc') sort = 'priceRwf'
    else if (sortParam === 'price_desc') sort = '-priceRwf'

    const where = await buildPropertySearchWhere(payload, urlParams)
    const res = await payload.find({
      collection: 'properties',
      where,
      sort,
      page,
      limit,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })

    return {
      docs: res.docs.map((doc: any) => {
        const { owner: _owner, ...rest } = doc
        return rest
      }),
      totalDocs: res.totalDocs,
      totalPages: res.totalPages,
      page: res.page,
      limit: res.limit,
    }
  },
  ['cms-properties-search'],
  {
    tags: [CACHE_TAGS.properties, CACHE_TAGS.locations, CACHE_TAGS.settings],
    revalidate: 120,
  }
)

export const getCachedPropertiesSearch = cache(
  async (params: {
    locale: 'en' | 'fr'
    category?: string
    type?: string
    district?: string
    sector?: string
    maxPriceRwf?: string
    status?: string
    beds?: string
    baths?: string
    ref?: string
    sort?: string
    page?: number
    limit?: number
  }) => {
    return fetchPropertiesSearchUncached(
      params.locale,
      params.category || '',
      params.type || '',
      params.district || '',
      params.sector || '',
      params.maxPriceRwf || '',
      params.status || '',
      params.beds || '',
      params.baths || '',
      params.ref || '',
      params.sort || 'featured',
      Math.max(1, params.page || 1),
      Math.min(24, Math.max(1, params.limit || 12))
    )
  }
)

const fetchPropertyMapPinsUncached = unstable_cache(
  async (
    locale: 'en' | 'fr',
    category: string,
    type: string,
    district: string,
    sector: string,
    maxPriceRwf: string,
    status: string
  ): Promise<MapPinItem[]> => {
    const payload = await getPayload({ config })
    const urlParams = new URLSearchParams()
    if (category) urlParams.set('category', category)
    if (type) urlParams.set('type', type)
    if (district) urlParams.set('district', district)
    if (sector) urlParams.set('sector', sector)
    if (maxPriceRwf) urlParams.set('maxPriceRwf', maxPriceRwf)
    if (status) urlParams.set('status', status)

    const baseWhere = await buildPropertySearchWhere(payload, urlParams)
    const where = {
      and: [
        ...(baseWhere.and || []),
        { latitude: { exists: true } },
        { longitude: { exists: true } },
      ],
    }

    const res = await payload.find({
      collection: 'properties',
      where,
      limit: 100,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })

    return res.docs
      .filter((doc: any) => typeof doc.latitude === 'number' && typeof doc.longitude === 'number')
      .map((doc: any) => {
        const cover = doc.gallery?.[0]?.photo
        const media = extractMediaSources(cover, doc.title)
        return {
          id: doc.id,
          slug: doc.slug,
          reference: doc.reference,
          title: doc.title,
          lat: doc.latitude,
          lng: doc.longitude,
          price: doc.price,
          currency: doc.currency,
          priceRwf: doc.priceRwf,
          pricePeriod: doc.pricePeriod,
          category: doc.listingCategory,
          propertyType: doc.propertyType,
          status: doc.status,
          locationText: formatLocationText(doc.district, doc.sector),
          thumbUrl: media?.thumbUrl || null,
        }
      })
  },
  ['cms-property-map-pins'],
  {
    tags: [CACHE_TAGS.properties, CACHE_TAGS.locations, CACHE_TAGS.settings],
    revalidate: 120,
  }
)

export const getCachedPropertyMapPins = cache(
  async (
    locale: 'en' | 'fr',
    filters?: {
      category?: string
      type?: string
      district?: string
      sector?: string
      maxPriceRwf?: string
      status?: string
    }
  ): Promise<any[]> => {
    try {
      return await fetchPropertyMapPinsUncached(
        locale,
        filters?.category || '',
        filters?.type || '',
        filters?.district || '',
        filters?.sector || '',
        filters?.maxPriceRwf || '',
        filters?.status || ''
      )
    } catch {
      return []
    }
  }
)

const fetchServicesUncached = unstable_cache(
  async (locale: 'en' | 'fr', limit: number) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'services',
      where: { published: { equals: true } },
      sort: 'sort',
      limit,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-services'],
  { tags: [CACHE_TAGS.services], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedServices = cache(
  async (locale: 'en' | 'fr', limit: number = 20): Promise<any[]> => {
    try {
      return await fetchServicesUncached(locale, limit)
    } catch {
      return []
    }
  }
)

const fetchServiceBySlugUncached = unstable_cache(
  async (slug: string, locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'services',
      where: {
        and: [{ slug: { equals: slug } }, { published: { equals: true } }],
      },
      limit: 1,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs[0] || null
  },
  ['cms-service-by-slug'],
  { tags: [CACHE_TAGS.services], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedServiceBySlug = cache(
  async (slug: string, locale: 'en' | 'fr'): Promise<any | null> => {
    try {
      return await fetchServiceBySlugUncached(slug, locale)
    } catch {
      return null
    }
  }
)

const fetchDevelopmentsUncached = unstable_cache(
  async (locale: 'en' | 'fr', limit: number) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'developments',
      where: { published: { equals: true } },
      sort: '-createdAt',
      limit,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-developments'],
  { tags: [CACHE_TAGS.developments, CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedDevelopments = cache(
  async (locale: 'en' | 'fr', limit: number = 50): Promise<any[]> => {
    try {
      return await fetchDevelopmentsUncached(locale, limit)
    } catch {
      return []
    }
  }
)

const fetchDevelopmentBySlugUncached = unstable_cache(
  async (slug: string, locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'developments',
      where: {
        and: [{ slug: { equals: slug } }, { published: { equals: true } }],
      },
      depth: 2,
      limit: 1,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs[0] || null
  },
  ['cms-development-by-slug'],
  { tags: [CACHE_TAGS.developments, CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedDevelopmentBySlug = cache(
  async (slug: string, locale: 'en' | 'fr'): Promise<any | null> => {
    try {
      return await fetchDevelopmentBySlugUncached(slug, locale)
    } catch {
      return null
    }
  }
)

const fetchDevelopmentPropertiesUncached = unstable_cache(
  async (developmentId: string, locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'properties',
      where: {
        and: [
          { development: { equals: developmentId } },
          { published: { equals: true } },
          { status: { in: ['available', 'reserved', 'under_construction'] } },
        ],
      },
      depth: 2,
      limit: 24,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-development-properties'],
  { tags: [CACHE_TAGS.properties, CACHE_TAGS.locations], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedDevelopmentProperties = cache(
  async (developmentId: string | number, locale: 'en' | 'fr'): Promise<any[]> => {
    try {
      return await fetchDevelopmentPropertiesUncached(String(developmentId), locale)
    } catch {
      return []
    }
  }
)

const fetchTeamMembersUncached = unstable_cache(
  async (locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'team-members',
      where: { published: { equals: true } },
      sort: 'sort',
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-team-members'],
  { tags: [CACHE_TAGS.team], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedTeamMembers = cache(async (locale: 'en' | 'fr'): Promise<any[]> => {
  try {
    return await fetchTeamMembersUncached(locale)
  } catch {
    return []
  }
})

const fetchTestimonialsUncached = unstable_cache(
  async (locale: 'en' | 'fr', limit: number) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'testimonials',
      where: { published: { equals: true } },
      limit,
      depth: 2,
      locale,
      fallbackLocale: 'en',
    })
    return res.docs
  },
  ['cms-testimonials'],
  { tags: [CACHE_TAGS.testimonials], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedTestimonials = cache(
  async (locale: 'en' | 'fr', limit: number = 12): Promise<any[]> => {
    try {
      return await fetchTestimonialsUncached(locale, limit)
    } catch {
      return []
    }
  }
)

const fetchSitemapDataUncached = unstable_cache(
  async () => {
    const payload = await getPayload({ config })
    const [propsRes, devsRes, srvsRes, pagesRes] = await Promise.all([
      payload.find({
        collection: 'properties',
        where: {
          and: [
            { published: { equals: true } },
            { status: { in: ['available', 'reserved', 'under_construction'] } },
          ],
        },
        limit: 1000,
        depth: 0,
        select: { slug: true, updatedAt: true },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'developments',
        where: { published: { equals: true } },
        limit: 500,
        depth: 0,
        select: { slug: true, updatedAt: true },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'services',
        where: { published: { equals: true } },
        limit: 100,
        depth: 0,
        select: { slug: true, updatedAt: true },
        overrideAccess: true,
      }),
      payload.find({
        collection: 'pages',
        where: { _status: { equals: 'published' } },
        limit: 200,
        depth: 0,
        select: { slug: true, updatedAt: true },
        overrideAccess: true,
      }),
    ])
    return {
      properties: propsRes.docs,
      developments: devsRes.docs,
      services: srvsRes.docs,
      pages: pagesRes.docs,
    }
  },
  ['cms-sitemap-data'],
  {
    tags: [CACHE_TAGS.properties, CACHE_TAGS.developments, CACHE_TAGS.services, CACHE_TAGS.pages],
    revalidate: DEFAULT_REVALIDATE_SEC,
  }
)

export async function getCachedSitemapData() {
  return fetchSitemapDataUncached()
}

const fetchPostsUncached = unstable_cache(
  async (locale: 'en' | 'fr', limit: number) => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'posts',
      where: { published: { equals: true } },
      sort: '-publishedAt,-createdAt',
      limit,
      depth: 1,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })
    return res.docs
  },
  ['cms-posts'],
  { tags: [CACHE_TAGS.posts], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedPosts = cache(
  async (locale: 'en' | 'fr', limit = 12): Promise<any[]> => {
    try {
      return await fetchPostsUncached(locale, limit)
    } catch {
      return []
    }
  }
)

const fetchPostBySlugUncached = unstable_cache(
  async (slug: string, locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'posts',
      where: { and: [{ slug: { equals: slug } }, { published: { equals: true } }] },
      limit: 1,
      depth: 2,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })
    return res.docs[0] || null
  },
  ['cms-post-by-slug'],
  { tags: [CACHE_TAGS.posts], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedPostBySlug = cache(
  async (slug: string, locale: 'en' | 'fr'): Promise<any | null> => {
    try {
      return await fetchPostBySlugUncached(slug, locale)
    } catch {
      return null
    }
  }
)

const fetchFaqsUncached = unstable_cache(
  async (locale: 'en' | 'fr') => {
    const payload = await getPayload({ config })
    const res = await payload.find({
      collection: 'faqs',
      where: { published: { equals: true } },
      sort: 'sort,createdAt',
      limit: 100,
      depth: 0,
      locale,
      fallbackLocale: 'en',
      overrideAccess: true,
    })
    return res.docs
  },
  ['cms-faqs'],
  { tags: [CACHE_TAGS.faqs], revalidate: DEFAULT_REVALIDATE_SEC }
)

export const getCachedFaqs = cache(async (locale: 'en' | 'fr'): Promise<any[]> => {
  try {
    return await fetchFaqsUncached(locale)
  } catch {
    return []
  }
})
