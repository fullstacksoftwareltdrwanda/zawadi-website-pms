export function formatLocationText(
  district?: { name?: string } | string | number | null,
  sector?: { name?: string } | string | number | null
): string {
  const districtName =
    district && typeof district === 'object' ? district.name : undefined
  const sectorName =
    sector && typeof sector === 'object' ? sector.name : undefined

  if (sectorName && districtName) {
    return `${sectorName}, ${districtName}`
  }
  if (districtName) {
    return districtName
  }
  return 'Kigali'
}
