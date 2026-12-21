import type { FilterOptionsProps, Payload, Where } from 'payload'

/**
 * Dynamically filters sector options to match the currently selected district.
 */
export function filterSectorsByDistrict({ data, siblingData }: FilterOptionsProps<any>): Where {
  const distRaw = (siblingData as any)?.district ?? (data as any)?.district
  const distId = typeof distRaw === 'object' && distRaw !== null ? distRaw.id : distRaw
  if (distId) {
    const query: Where = {
      and: [{ level: { equals: 'sector' } }, { parent: { equals: distId } }],
    }
    return query
  }
  return { level: { equals: 'sector' } }
}

/**
 * Generates a URL-safe unique slug from a title/name when no custom slug is provided.
 */
export async function resolveUniqueSlug({
  payload,
  collection,
  incomingSlug,
  existingSlug,
  sourceValue,
  fallback,
  excludeId,
}: {
  payload: Payload
  collection: 'properties' | 'developments' | 'services' | 'features' | 'posts'
  incomingSlug?: unknown
  existingSlug?: unknown
  sourceValue?: unknown
  fallback: string
  excludeId?: string | number
}): Promise<string | undefined> {
  const cleanIncoming = typeof incomingSlug === 'string' ? incomingSlug.trim() : ''
  const cleanExisting = typeof existingSlug === 'string' ? existingSlug.trim() : ''
  if (cleanIncoming || cleanExisting || !sourceValue) {
    return undefined
  }

  const rawText =
    typeof sourceValue === 'string'
      ? sourceValue
      : (sourceValue as any)?.en || (sourceValue as any)?.fr || fallback
  const baseSlug =
    String(rawText)
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || fallback

  let candidate = baseSlug
  let suffix = 2
  while (true) {
    const exists = await payload.find({
      collection,
      where: {
        and: [
          { slug: { equals: candidate } },
          ...(excludeId ? [{ id: { not_equals: excludeId } }] : []),
        ],
      },
      limit: 1,
      depth: 0,
      overrideAccess: true,
    })
    if (exists.totalDocs === 0) return candidate
    candidate = `${baseSlug}-${suffix++}`
  }
}
