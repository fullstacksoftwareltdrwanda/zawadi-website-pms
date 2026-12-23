import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'

test.describe('ZAWADI HOMES Public & Security End-to-End', () => {
  test('home search navigates to filtered properties listing cleanly', async ({ page }) => {
    await page.goto('/', { waitUntil: 'networkidle' })
    await expect(page.locator('h1')).toContainText('Beyond Property. Building Legacy.')

    await page.selectOption('#home-search-category', 'sale')
    await expect(page.locator('#home-search-category')).toHaveValue('sale')
    await page.selectOption('#home-search-district', 'gasabo')
    await expect(page.locator('#home-search-district')).toHaveValue('gasabo')
    await page.click('button[type="submit"]')

    await expect(page).toHaveURL(/\/properties\?.*category=sale.*district=gasabo/)
  })

  test('language switch keeps the same route in French and back to English', async ({ page }) => {
    await page.goto('/fees')
    await expect(page.locator('h1')).toContainText('Visit and booking fees')

    const desktopFr = page.locator('header nav + div button:has-text("FR")').first()
    if (await desktopFr.isVisible()) {
      await desktopFr.click()
    } else {
      await page.click('button[aria-label="Open menu"]')
      await page.locator('[role="dialog"] button:has-text("FR")').click()
    }
    await expect(page).toHaveURL(/\/fr\/frais/)
    await expect(page.locator('h1')).toContainText('Frais de visite et de réservation')

    const desktopEn = page.locator('header button:has-text("EN"):visible').first()
    if (await desktopEn.isVisible()) {
      await desktopEn.click()
    } else {
      await page.click('button[aria-label="Ouvrir le menu"]')
      await page.locator('[role="dialog"] button:has-text("EN")').click()
    }
    await expect(page).toHaveURL(/\/fees$/)
  })

  test('contact form validates inputs and submits cleanly', async ({ page }) => {
    await page.goto('/contact')

    await page.click('button[type="submit"]')
    await expect(page.locator('text=Enter your name.')).toBeVisible()

    await page.fill('#contact-name', 'E2E Visitor')
    await page.fill('#contact-email', 'visitor@example.com')
    await page.fill('#contact-message', 'Looking to visit properties in Kigali next week.')
    await page.click('#contact-consent')
    await page.click('button[type="submit"]')

    await expect(page.locator('text=We received your message')).toBeVisible()
  })

  test('newsletter signup hits API cleanly without errors', async ({ page }) => {
    await page.goto('/')
    const emailInput = page.locator('input[placeholder="Your email address"]').first()
    await emailInput.fill('newsletter.e2e@example.com')
    await page.locator('#nl-consent-main').click()
    await emailInput.locator('..').locator('button[type="submit"]').click()

    await expect(
      page.locator('text=Thank you. We have sent a confirmation link to your email.')
    ).toBeVisible()
  })

  test('private media, newsletter action routes, localized 404, and robots rules hold', async ({
    request,
    page,
  }) => {
    const privateRes = await request.get('/api/private-media/999999')
    expect([401, 404]).toContain(privateRes.status())

    const healthRes = await request.get('/api/health')
    expect(healthRes.status()).toBe(200)
    expect(await healthRes.json()).toEqual({ ok: true })

    const confirmRedirect = await request.get('/newsletter/confirm', { maxRedirects: 0 })
    expect([302, 307]).toContain(confirmRedirect.status())

    const unsubRedirect = await request.get('/newsletter/unsubscribe', { maxRedirects: 0 })
    expect([302, 307]).toContain(unsubRedirect.status())

    const robotsRes = await request.get('/robots.txt')
    expect(robotsRes.status()).toBe(200)
    const robotsTxt = await robotsRes.text()
    expect(robotsTxt).toContain('/zawa/admin/')
    expect(robotsTxt).toContain('/zawa/cms/')

    const legacyAdminRedirect = await request.get('/admin', { maxRedirects: 0 })
    expect([302, 307]).toContain(legacyAdminRedirect.status())
    expect(legacyAdminRedirect.headers()['location']).toContain('/zawa/admin')

    const adminLoginRes = await request.get('/zawa/admin/login')
    expect(adminLoginRes.status()).toBe(200)

    await page.goto('/fr/page-introuvable-test')
    await expect(page.locator('h1')).toContainText('Page introuvable')
  })

  test('core public pages have zero axe accessibility violations and zero horizontal overflow', async ({
    page,
  }) => {
    test.setTimeout(90_000)
    for (const url of ['/', '/properties', '/contact', '/fees', '/about', '/services', '/fr', '/fr/biens', '/fr/frais', '/fr/a-propos']) {
      await page.goto(url)
      const overflow = await page.evaluate(
        () => document.documentElement.scrollWidth > document.documentElement.clientWidth
      )
      expect(overflow, `Horizontal overflow detected on ${url}`).toBe(false)

      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa'])
        .analyze()
      expect(results.violations, `Violations on ${url}`).toEqual([])
    }
  })
})
