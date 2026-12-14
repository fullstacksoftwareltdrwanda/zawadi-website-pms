import { describe, it, expect } from 'vitest'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import sharp from 'sharp'
import { processMedia, deleteMediaAssets } from '@/lib/media'
import {
  inquirySchema,
  intentSchema,
  isValidVirtualTourUrl,
  newsletterSchema,
  toVirtualTourEmbedUrl,
} from '@/lib/validators'

describe('ZAWADI HOMES: Validation Schemas & Media Watermarking', () => {
  it('validates inquiry form, enforces phone-or-email, and traps honeypot', () => {
    const missingContact = inquirySchema.safeParse({
      type: 'inquiry',
      name: 'Jean Paul',
      phone: '',
      email: '',
      message: 'Please share details about house ZH-0001.',
      locale: 'en',
      consent: true,
      website: '',
    })
    expect(missingContact.success).toBe(false)

    const botTrap = inquirySchema.safeParse({
      type: 'inquiry',
      name: 'Bot',
      email: 'bot@example.com',
      message: 'Automated message spam message',
      locale: 'en',
      consent: true,
      website: 'https://spam.example.com',
    })
    expect(botTrap.success).toBe(false)

    const valid = inquirySchema.safeParse({
      type: 'meeting',
      name: 'Claire Uwimana',
      phone: '+250788000000',
      email: 'claire@example.com',
      preferredTime: 'Friday 10:00',
      message: 'I would like to schedule a viewing meeting for next week.',
      locale: 'fr',
      consent: true,
      website: '',
    })
    expect(valid.success).toBe(true)
  })

  it('validates intent and newsletter schemas including honeypot', () => {
    expect(
      intentSchema.safeParse({ type: 'visit', propertyId: 12, locale: 'en' }).success
    ).toBe(true)
    expect(
      intentSchema.safeParse({ type: 'invalid', propertyId: 12, locale: 'en' }).success
    ).toBe(false)

    expect(
      newsletterSchema.safeParse({
        email: 'Subscriber@Example.com',
        name: 'Alice',
        locale: 'fr',
        consent: true,
        website: '',
      }).success
    ).toBe(true)

    expect(
      newsletterSchema.safeParse({
        email: 'Subscriber@Example.com',
        locale: 'en',
        consent: true,
        website: 'http://bot.invalid',
      }).success
    ).toBe(false)
  })

  it('enforces allowed HTTPS virtual tour providers and builds embed URLs', () => {
    expect(isValidVirtualTourUrl('https://www.youtube.com/watch?v=dQw4w9WgXcQ')).toBe(true)
    expect(isValidVirtualTourUrl('https://youtu.be/dQw4w9WgXcQ')).toBe(true)
    expect(isValidVirtualTourUrl('https://vimeo.com/123456')).toBe(true)
    expect(isValidVirtualTourUrl('https://my.matterport.com/show/?m=abc')).toBe(true)
    expect(isValidVirtualTourUrl('http://youtube.com/watch?v=123')).toBe(false)
    expect(isValidVirtualTourUrl('https://evil.example.com/embed')).toBe(false)

    expect(toVirtualTourEmbedUrl('https://youtu.be/abc123')).toBe(
      'https://www.youtube-nocookie.com/embed/abc123'
    )
    expect(toVirtualTourEmbedUrl('https://vimeo.com/987654')).toBe(
      'https://player.vimeo.com/video/987654'
    )
  })

  it('strips EXIF metadata, generates AVIF/WebP derivatives, and applies watermark cleanly across sizes', async () => {
    const tmpRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'zawa-media-test-'))
    const origPath = path.join(tmpRoot, 'sample.jpg')
    process.env.MEDIA_PUBLIC_DIR = tmpRoot

    // Create sample JPEG with fake EXIF metadata
    await sharp({
      create: {
        width: 2400,
        height: 1600,
        channels: 3,
        background: { r: 220, g: 225, b: 220 },
      },
    })
      .withMetadata({ exif: { IFD0: { Make: 'TestPhoneGPS' } } })
      .jpeg({ quality: 90 })
      .toFile(origPath)

    // Test property (watermarked bottom-right, 25%)
    const propDerivatives = await processMedia({
      mediaId: 'test-prop-1',
      originalFilePath: origPath,
      usage: 'property',
      watermarkEnabled: true,
      watermarkPosition: 'bottom-right',
      watermarkWidthPercent: 25,
    })

    expect(propDerivatives).toHaveLength(8) // 4 widths x (avif + webp)
    const cardWebpPath = path.join(tmpRoot, 'test-prop-1', 'card.webp')
    expect(fs.existsSync(cardWebpPath)).toBe(true)

    const outMeta = await sharp(cardWebpPath).metadata()
    expect(outMeta.width).toBe(960)
    expect(outMeta.exif).toBeUndefined()

    // Test small image (320px wide, bottom-left) - no enlargement above 320px
    const smallPath = path.join(tmpRoot, 'small.png')
    await sharp({
      create: {
        width: 320,
        height: 240,
        channels: 3,
        background: { r: 200, g: 200, b: 200 },
      },
    })
      .png()
      .toFile(smallPath)

    const smallDerivatives = await processMedia({
      mediaId: 'test-small-1',
      originalFilePath: smallPath,
      usage: 'development',
      watermarkEnabled: true,
      watermarkPosition: 'bottom-left',
      watermarkWidthPercent: 22,
    })
    expect(smallDerivatives.every((d) => d.width === 320)).toBe(true)

    // Team image should NOT crash and marks clean outputs without watermark
    const teamDerivatives = await processMedia({
      mediaId: 'test-team-1',
      originalFilePath: smallPath,
      usage: 'team',
    })
    expect(teamDerivatives).toHaveLength(8)

    deleteMediaAssets('test-prop-1')
    deleteMediaAssets('test-small-1')
    deleteMediaAssets('test-team-1')
    fs.rmSync(tmpRoot, { recursive: true, force: true })
  }, 30_000)
})
