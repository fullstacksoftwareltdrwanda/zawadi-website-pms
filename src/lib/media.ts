import fs from 'node:fs'
import path from 'node:path'
import sharp from 'sharp'

export interface DerivativeResult {
  size: 'thumb' | 'card' | 'detail' | 'full'
  format: 'avif' | 'webp'
  url: string
  width: number
  height: number
}

export interface ProcessMediaOptions {
  mediaId: string
  originalFilePath: string
  usage: 'property' | 'development' | 'team' | 'testimonial' | 'general'
  watermarkEnabled?: boolean
  watermarkPosition?: 'bottom-left' | 'bottom-right'
  watermarkWidthPercent?: number
}

const WIDTHS = {
  thumb: 480,
  card: 960,
  detail: 1600,
  full: 2200,
} as const

export async function processMedia({
  mediaId,
  originalFilePath,
  usage,
  watermarkEnabled = true,
  watermarkPosition = 'bottom-left',
  watermarkWidthPercent = 22,
}: ProcessMediaOptions): Promise<DerivativeResult[]> {
  const publicMediaDir = process.env.MEDIA_PUBLIC_DIR || './storage/media'
  const targetDir = path.resolve(publicMediaDir, String(mediaId))
  fs.mkdirSync(targetDir, { recursive: true })

  // 1. Read original, apply EXIF rotation, strip all metadata (including GPS)
  const originalBuffer = fs.readFileSync(originalFilePath)
  const rotatedBuffer = await sharp(originalBuffer).rotate().toBuffer()
  const metadata = await sharp(rotatedBuffer).metadata()

  const origWidth = metadata.width || 1200
  const origHeight = metadata.height || 800

  const shouldWatermark =
    watermarkEnabled && (usage === 'property' || usage === 'development')

  let watermarkLockupBuffer: Buffer | null = null
  let watermarkMasterWidth = 1200

  if (shouldWatermark) {
    const wmPath = path.resolve(process.cwd(), 'public/brand/watermark-lockup.png')
    if (fs.existsSync(wmPath)) {
      watermarkLockupBuffer = fs.readFileSync(wmPath)
      const wmMasterMeta = await sharp(watermarkLockupBuffer).metadata()
      watermarkMasterWidth = wmMasterMeta.width || 1200
    }
  }

  const results: DerivativeResult[] = []

  // 2. Process each defined width cleanly
  for (const [sizeKey, targetWidth] of Object.entries(WIDTHS) as [
    'thumb' | 'card' | 'detail' | 'full',
    number,
  ][]) {
    // Avoid enlargement beyond original width
    const effectiveWidth = Math.min(targetWidth, origWidth)
    const effectiveHeight = Math.max(1, Math.round((effectiveWidth / origWidth) * origHeight))

    let pipeline = sharp(rotatedBuffer).resize(effectiveWidth, effectiveHeight)

    // 3. Apply watermark for property and development photos (Section 13.2)
    if (shouldWatermark && watermarkLockupBuffer) {
      const clampedPercent = Math.min(40, Math.max(10, watermarkWidthPercent))
      // Never upscale the lockup beyond its master size
      const desiredWmWidth = Math.max(24, Math.round(effectiveWidth * (clampedPercent / 100)))
      const wmWidth = Math.min(desiredWmWidth, watermarkMasterWidth, effectiveWidth - 4)
      const margin = Math.round(effectiveWidth * 0.03)

      const resizedWatermark = await sharp(watermarkLockupBuffer)
        .resize({ width: Math.max(16, wmWidth) })
        .toBuffer()

      const wmMeta = await sharp(resizedWatermark).metadata()
      const wmHeight = wmMeta.height || Math.round(wmWidth * 0.25)

      const top = effectiveHeight - wmHeight - margin
      const left =
        watermarkPosition === 'bottom-left'
          ? margin
          : effectiveWidth - (wmMeta.width || wmWidth) - margin

      pipeline = pipeline.composite([
        {
          input: resizedWatermark,
          top: Math.max(0, Math.min(top, effectiveHeight - wmHeight)),
          left: Math.max(0, Math.min(left, effectiveWidth - (wmMeta.width || wmWidth))),
        },
      ])
    }

    // 4. Write AVIF (quality 50) & WebP (quality 80) atomically via temporary files
    const avifFileName = `${sizeKey}.avif`
    const webpFileName = `${sizeKey}.webp`

    const avifPath = path.join(targetDir, avifFileName)
    const webpPath = path.join(targetDir, webpFileName)
    const avifTmp = path.join(targetDir, `${sizeKey}.${process.pid}.${Date.now()}.tmp.avif`)
    const webpTmp = path.join(targetDir, `${sizeKey}.${process.pid}.${Date.now()}.tmp.webp`)

    await pipeline.clone().avif({ quality: 50 }).toFile(avifTmp)
    fs.renameSync(avifTmp, avifPath)

    await pipeline.clone().webp({ quality: 80 }).toFile(webpTmp)
    fs.renameSync(webpTmp, webpPath)

    results.push(
      {
        size: sizeKey,
        format: 'avif',
        url: `/media/${mediaId}/${avifFileName}`,
        width: effectiveWidth,
        height: effectiveHeight,
      },
      {
        size: sizeKey,
        format: 'webp',
        url: `/media/${mediaId}/${webpFileName}`,
        width: effectiveWidth,
        height: effectiveHeight,
      }
    )
  }

  return results
}

export function deleteMediaAssets(mediaId: string | number, filename?: string | null) {
  const publicMediaDir = process.env.MEDIA_PUBLIC_DIR || './storage/media'
  const privateMediaDir = process.env.MEDIA_PRIVATE_DIR || './storage/private-media'

  const targetPublicDir = path.resolve(publicMediaDir, String(mediaId))
  if (fs.existsSync(targetPublicDir)) {
    fs.rmSync(targetPublicDir, { recursive: true, force: true })
  }

  if (filename) {
    const privatePath = path.resolve(privateMediaDir, filename)
    if (fs.existsSync(privatePath)) {
      fs.unlinkSync(privatePath)
    }
  }
}
