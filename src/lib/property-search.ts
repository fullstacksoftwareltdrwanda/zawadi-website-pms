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
  const propertyGroup = searchParams.get('group')
  const type = searchParams.get('type')
  const districtParam = searchParams.get('district')
  const sectorParam = searchParams.get('sector')
  const maxPriceRwfParam = searchParams.get('maxPriceRwf')
  const statusParam = searchParams.get('status')
  const bedsParam = searchParams.get('beds')
  const bathsParam = searchParams.get('baths')
  const refParam = searchParams.get('ref')
  const qParam = searchParams.get('q')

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
  } else if (
    category &&
    ['residential', 'commercial', 'developments', 'land'].includes(category)
  ) {
    conditions.push({ category: { equals: category } })
  }

  if (
    propertyGroup &&
    ['residential', 'commercial', 'developments', 'land'].includes(propertyGroup)
  ) {
    conditions.push({ category: { equals: propertyGroup } })
  }

  if (
    type &&
    [
      'house',
      'apartment',
      'townhouse',
      'semi_detached',
      'studio',
      'office',
      'retail',
      'commercial',
      'industrial',
      'land',
    ].includes(type)
  ) {
    conditions.push({ propertyType: { equals: type } })
  }

  if (bedsParam) {
    const minBeds = Number(bedsParam)
    if (Number.isFinite(minBeds) && minBeds > 0) {
      conditions.push({ bedrooms: { greater_than_equal: minBeds } })
    }
  }

  if (bathsParam) {
    const minBaths = Number(bathsParam)
    if (Number.isFinite(minBaths) && minBaths > 0) {
      conditions.push({ bathrooms: { greater_than_equal: minBaths } })
    }
  }

  if (refParam && refParam.trim()) {
    conditions.push({ reference: { contains: refParam.trim().toUpperCase() } })
  }

  if (qParam && qParam.trim()) {
    conditions.push({
      or: [
        { title: { contains: qParam.trim() } },
        { locationText: { contains: qParam.trim() } },
        { reference: { contains: qParam.trim().toUpperCase() } },
      ],
    })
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
