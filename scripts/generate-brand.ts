import fs from 'node:fs'
import path from 'node:path'
import { pathToFileURL } from 'node:url'
import sharp from 'sharp'

async function renderLockupsWithPlaywright(
  lockupHtmlPath: string,
  publicBrandDir: string
): Promise<boolean> {
  try {
    const { chromium } = await import('@playwright/test')
    const launchOptions: Array<Record<string, any>> = [
      { headless: true },
      { channel: 'chrome', headless: true },
      { channel: 'msedge', headless: true },
    ]

    let browser: any = null
    for (const opts of launchOptions) {
      try {
        browser = await chromium.launch(opts)
        break
      } catch {
        browser = null
      }
    }

    if (!browser) return false

    try {
      const page = await browser.newPage({
        viewport: { width: 1400, height: 1400 },
        deviceScaleFactor: 1,
      })
      await page.goto(pathToFileURL(lockupHtmlPath).href, { waitUntil: 'load' })
      await page.evaluate(() => document.fonts.ready)

      const wmLocator = page.locator('#watermark-lockup')
      await wmLocator.screenshot({
        path: path.join(publicBrandDir, 'watermark-lockup.png'),
        omitBackground: true,
      })

      const ogLocator = page.locator('#og-default')
      await ogLocator.screenshot({
        path: path.join(publicBrandDir, 'og-default.png'),
      })
      return true
    } finally {
      await browser.close()
    }
  } catch {
    return false
  }
}

async function generateBrandAssets() {
  const brandDir = path.resolve(process.cwd(), 'brand')
  const publicBrandDir = path.resolve(process.cwd(), 'public/brand')
  const publicDir = path.resolve(process.cwd(), 'public')

  fs.mkdirSync(publicBrandDir, { recursive: true })

  const iconSvg = fs.readFileSync(path.join(brandDir, 'icon.svg'))
  const lockupPrimarySvg = fs.readFileSync(path.join(brandDir, 'lockup-primary.svg'))
  const lockupReversedSvg = fs.readFileSync(path.join(brandDir, 'lockup-reversed.svg'))

  // Copy source SVGs to public/brand
  for (const name of ['icon.svg', 'icon-dark.svg', 'lockup-primary.svg', 'lockup-reversed.svg']) {
    fs.copyFileSync(path.join(brandDir, name), path.join(publicBrandDir, name))
  }

  // Root icon copies for light/dark browser tabs
  fs.copyFileSync(path.join(brandDir, 'icon.svg'), path.join(publicDir, 'icon.svg'))
  fs.copyFileSync(path.join(brandDir, 'icon-dark.svg'), path.join(publicDir, 'icon-dark.svg'))

  // Favicon & app icon PNGs
  await sharp(iconSvg).resize(16, 16).png().toFile(path.join(publicBrandDir, 'favicon-16.png'))
  await sharp(iconSvg).resize(32, 32).png().toFile(path.join(publicBrandDir, 'favicon-32.png'))
  await sharp(iconSvg).resize(180, 180).png().toFile(path.join(publicBrandDir, 'apple-icon.png'))
  await sharp(iconSvg).resize(192, 192).png().toFile(path.join(publicBrandDir, 'icon-192.png'))

  // 512px maskable icon with 10% safe padding on each side
  await sharp(iconSvg)
    .resize(410, 410)
    .extend({
      top: 51,
      bottom: 51,
      left: 51,
      right: 51,
      background: { r: 15, g: 59, b: 76, alpha: 0 },
    })
    .png()
    .toFile(path.join(publicBrandDir, 'icon-512.png'))

  fs.copyFileSync(path.join(publicBrandDir, 'favicon-32.png'), path.join(publicDir, 'favicon.ico'))
  fs.copyFileSync(path.join(publicBrandDir, 'apple-icon.png'), path.join(publicDir, 'apple-icon.png'))

  const lockupHtmlPath = path.join(brandDir, 'lockup.html')
  const renderedWithBrowser =
    fs.existsSync(lockupHtmlPath) &&
    (await renderLockupsWithPlaywright(lockupHtmlPath, publicBrandDir))

  if (!renderedWithBrowser) {
    // Fallback Sharp SVG rendering if no Chromium/Chrome/Edge is available
    const ogLockupBuffer = await sharp(lockupPrimarySvg).resize(600).png().toBuffer()
    const ogTaglineSvg = Buffer.from(`
      <svg width="1200" height="630" xmlns="http://www.w3.org/2000/svg">
        <rect width="1200" height="630" fill="#F6F7F5"/>
        <text x="600" y="420" font-family="'Plus Jakarta Sans', system-ui, sans-serif" font-weight="600" font-size="28" fill="#5E8C8A" text-anchor="middle">Beyond Property. Building Legacy.</text>
        <text x="600" y="465" font-family="'Inter', system-ui, sans-serif" font-weight="400" font-size="20" fill="#5F6B73" text-anchor="middle">Kigali, Rwanda · zawa.rw</text>
      </svg>
    `)
    await sharp(ogTaglineSvg)
      .composite([{ input: ogLockupBuffer, top: 170, left: 300 }])
      .png()
      .toFile(path.join(publicBrandDir, 'og-default.png'))

    const watermarkPlateSvg = Buffer.from(`
      <svg width="1200" height="280" xmlns="http://www.w3.org/2000/svg">
        <rect x="0" y="0" width="1200" height="280" rx="14" fill="#0F3B4C" fill-opacity="0.85"/>
      </svg>
    `)
    const watermarkLogoBuffer = await sharp(lockupReversedSvg).resize(1000).png().toBuffer()
    await sharp(watermarkPlateSvg)
      .composite([{ input: watermarkLogoBuffer, top: 10, left: 100 }])
      .png()
      .toFile(path.join(publicBrandDir, 'watermark-lockup.png'))
  }

  console.log(
    `Brand assets generated (${renderedWithBrowser ? 'Playwright + bundled Plus Jakarta Sans' : 'Sharp SVG fallback'}).`
  )
}

generateBrandAssets().catch((err) => {
  console.error(err)
  process.exit(1)
})
