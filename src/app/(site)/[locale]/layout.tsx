import type { Metadata } from 'next'
import { NextIntlClientProvider } from 'next-intl'
import { getMessages } from 'next-intl/server'
import { notFound } from 'next/navigation'
import { Toaster } from 'sonner'
import { routing } from '@/i18n/routing'
import { inter, plusJakartaSans } from '@/app/fonts'
import { SiteHeader } from '@/components/site/SiteHeader'
import { SiteFooter } from '@/components/site/SiteFooter'
import { VisitTracker } from '@/components/site/VisitTracker'
import { FloatingWhatsApp } from '@/components/site/FloatingWhatsApp'
import { getSiteBaseUrl } from '@/lib/seo'
import { extractMediaSources } from '@/lib/media-utils'
import { getCachedNavigation, getCachedSettings } from '@/lib/cms-cache'
import '@/app/globals.css'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  const isFr = locale === 'fr'
  const settings = await getCachedSettings()

  const title =
    settings?.defaultTitle ||
    (isFr
      ? 'ZAWADI HOMES · Biens immobiliers à Kigali et au Rwanda'
      : 'ZAWADI HOMES · Properties in Kigali and Rwanda')
  const description =
    settings?.defaultDescription ||
    (isFr ? settings?.taglineFr : settings?.taglineEn) ||
    (isFr ? 'Au-delà de la propriété. Bâtir un héritage.' : 'Beyond Property. Building Legacy.')

  const ogMedia = extractMediaSources(settings?.defaultOgImage, title)
  const ogUrl = ogMedia?.cardUrl || '/brand/og-default.png'

  return {
    metadataBase: new URL(getSiteBaseUrl()),
    title,
    description,
    icons: {
      icon: [
        { url: '/brand/icon.svg', media: '(prefers-color-scheme: light)' },
        { url: '/brand/icon-dark.svg', media: '(prefers-color-scheme: dark)' },
        { url: '/brand/favicon-32.png', sizes: '32x32', type: 'image/png' },
        { url: '/brand/favicon-16.png', sizes: '16x16', type: 'image/png' },
      ],
      apple: '/brand/apple-icon.png',
    },
    openGraph: {
      title,
      description,
      images: [{ url: ogUrl, width: 1200, height: 630, alt: 'ZAWADI HOMES' }],
    },
  }
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params

  if (!routing.locales.includes(locale as any)) {
    notFound()
  }

  const loc = locale === 'fr' ? 'fr' : 'en'
  const [messages, settings, navigation] = await Promise.all([
    getMessages({ locale: loc }),
    getCachedSettings(),
    getCachedNavigation(loc),
  ])

  const headerLinks = Array.isArray(navigation?.headerLinks)
    ? navigation.headerLinks.map((l: any) => ({
        label: l.label,
        url: l.type === 'page' && l.page?.slug ? `/${l.page.slug}` : l.url || '/',
      }))
    : undefined

  return (
    <html lang={locale} className={`${inter.variable} ${plusJakartaSans.variable}`}>
      <head>
        <meta name="color-scheme" content="light" />
        <link rel="manifest" href="/site.webmanifest" />
      </head>
      <body className="min-h-screen flex flex-col bg-canvas text-ink antialiased">
        <a
          href="#main-content"
          className="sr-only focus:not-sr-only focus:fixed focus:top-4 focus:left-4 z-50 bg-primary text-white px-4 py-2 rounded-[10px]"
        >
          {locale === 'fr' ? 'Aller au contenu' : 'Skip to content'}
        </a>
        <NextIntlClientProvider messages={messages} locale={locale}>
          <VisitTracker locale={locale} />
          <SiteHeader
            locale={locale}
            headerLinks={headerLinks}
            whatsappNumber={settings?.whatsappNumber}
          />
          <main id="main-content" className="flex-1">
            {children}
          </main>
          <SiteFooter locale={locale} settings={settings} navigation={navigation} />
          <FloatingWhatsApp whatsappNumber={settings?.whatsappNumber} locale={locale} />
          <Toaster position="bottom-left" richColors />
        </NextIntlClientProvider>
      </body>
    </html>
  )
}
