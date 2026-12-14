const PUBLIC_STATUSES = ['available', 'reserved', 'under_construction'] as const

async function resolveLocationId(
  payload: any,
  value: string | null,
  level: 'district' | 'sector'
): Promise<string | number | null> {
  if (!value || value === 'all') return null
  if (/^\d+$/.test(value)) return Number(value)
  const found = await payload.find({
    collection: 'locations',
    where: {
      and: [{ slug: { equals: value } }, { level: { equals: level } }],
    },
    limit: 1,
    depth: 0,
    overrideAccess: true,
  })
  return found.docs[0]?.id ?? null
}

export async function buildPropertySearchWhere(
  payload: any,
  searchParams: URLSearchParams
): Promise<any> {
  const category = searchParams.get('category')
  const type = searchParams.get('type')
  const districtParam = searchParams.get('district')
  const sectorParam = searchParams.get('sector')
  const maxPriceRwfParam = searchParams.get('maxPriceRwf')
  const statusParam = searchParams.get('status')

  const requestedStatuses = statusParam
    ? statusParam
        .split(',')
        .map((s) => s.trim())
        .filter((s) => (PUBLIC_STATUSES as readonly string[]).includes(s))
    : [...PUBLIC_STATUSES]

  const effectiveStatuses =
    requestedStatuses.length > 0 ? requestedStatuses : [...PUBLIC_STATUSES]

  const conditions: any[] = [
    { published: { equals: true } },
    { status: { in: effectiveStatuses } },
  ]

  if (category === 'sale' || category === 'rent') {
    conditions.push({ listingCategory: { equals: category } })
  }

  if (
    type &&
    ['house', 'apartment', 'studio', 'office', 'commercial', 'land'].includes(type)
  ) {
    conditions.push({ propertyType: { equals: type } })
  }

  if (districtParam && districtParam !== 'all') {
    const distId = await resolveLocationId(payload, districtParam, 'district')
    if (distId === null) {
      conditions.push({ id: { equals: -1 } })
    } else {
      conditions.push({ district: { equals: distId } })
    }
  }

  if (sectorParam && sectorParam !== 'all') {
    const secId = await resolveLocationId(payload, sectorParam, 'sector')
    if (secId === null) {
      conditions.push({ id: { equals: -1 } })
    } else {
      conditions.push({ sector: { equals: secId } })
    }
  }

  if (maxPriceRwfParam) {
    const maxVal = Number(maxPriceRwfParam)
    if (Number.isFinite(maxVal) && maxVal > 0) {
      conditions.push({ priceRwf: { less_than_equal: maxVal } })
    }
  }

  return { and: conditions }
}
