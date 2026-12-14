export interface MediaDerivative {
  size?: string | null
  format?: string | null
  url?: string | null
  width?: number | null
  height?: number | null
}

export interface MediaSources {
  avifSrcSet: string
  webpSrcSet: string
  fallbackUrl: string
  cardUrl: string
  thumbUrl: string
  width: number
  height: number
  alt: string
}

export function extractMediaSources(
  mediaDoc: any,
  fallbackAlt: string = 'ZAWADI HOMES property photo'
): MediaSources | null {
  if (!mediaDoc || typeof mediaDoc !== 'object') return null

  const derivatives: MediaDerivative[] = Array.isArray(mediaDoc.derivatives)
    ? mediaDoc.derivatives
    : []

  if (derivatives.length === 0) return null

  const avifList = derivatives
    .filter((d) => d.format === 'avif' && d.url && d.width)
    .sort((a, b) => (a.width || 0) - (b.width || 0))
  const webpList = derivatives
    .filter((d) => d.format === 'webp' && d.url && d.width)
    .sort((a, b) => (a.width || 0) - (b.width || 0))

  const avifSrcSet = avifList.map((d) => `${d.url} ${d.width}w`).join(', ')
  const webpSrcSet = webpList.map((d) => `${d.url} ${d.width}w`).join(', ')

  const cardWebp = webpList.find((d) => d.size === 'card') || webpList[0]
  const thumbWebp = webpList.find((d) => d.size === 'thumb') || webpList[0]
  const fallbackUrl = cardWebp?.url || avifList[0]?.url || ''

  if (!fallbackUrl) return null

  return {
    avifSrcSet,
    webpSrcSet,
    fallbackUrl,
    cardUrl: cardWebp?.url || fallbackUrl,
    thumbUrl: thumbWebp?.url || fallbackUrl,
    width: cardWebp?.width || 960,
    height: cardWebp?.height || 640,
    alt: (typeof mediaDoc.alt === 'string' && mediaDoc.alt.trim()) || fallbackAlt,
  }
}
