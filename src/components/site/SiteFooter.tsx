import React from 'react'
import { Link } from '@/i18n/routing'
import { formatOpeningHoursSummary } from '@/lib/hours'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { FooterNewsletterGate } from './FooterNewsletterGate'

export function SiteFooter({
  locale,
  settings,
  navigation,
}: {
  locale: string
  settings: any
  navigation: any
}) {
  const isFr = locale === 'fr'
  const callNumber = settings?.callNumber || '+250 788 211 515'
  const whatsappNumber = settings?.whatsappNumber || '250788211515'
  const email = settings?.email || 'info@zawa.rw'
  const address = settings?.addressText || 'Kigali, Rwanda'
  const tagline = isFr
    ? settings?.taglineFr || 'Au-delà de la propriété. Bâtir un héritage.'
    : settings?.taglineEn || 'Beyond Property. Building Legacy.'
  const hoursSummary = formatOpeningHoursSummary(settings?.openingHours, locale)
  const instagramUrl = settings?.instagramUrl?.trim()
  const tiktokUrl = settings?.tiktokUrl?.trim()

  const columns =
    Array.isArray(navigation?.footerColumns) && navigation.footerColumns.length > 0
      ? navigation.footerColumns
      : isFr
        ? [
            {
              title: 'Navigation',
              links: [
                { label: 'Biens', url: '/properties' },
                { label: 'Développements', url: '/developments' },
                { label: 'Services', url: '/services' },
                { label: 'Blog', url: '/blog' },
                { label: 'À propos', url: '/about' },
              ],
            },
            {
              title: 'Informations',
              links: [
                { label: 'FAQ', url: '/faqs' },
                { label: 'Frais de visite et réservation', url: '/fees' },
                { label: 'Contact', url: '/contact' },
                { label: 'Confidentialité', url: '/privacy' },
                { label: "Conditions d'utilisation", url: '/terms' },
              ],
            },
          ]
        : [
            {
              title: 'Explore',
              links: [
                { label: 'Properties', url: '/properties' },
                { label: 'Developments', url: '/developments' },
                { label: 'Services', url: '/services' },
                { label: 'Blog', url: '/blog' },
                { label: 'About', url: '/about' },
              ],
            },
            {
              title: 'Information',
              links: [
                { label: 'FAQs', url: '/faqs' },
                { label: 'Visit & booking fees', url: '/fees' },
                { label: 'Contact', url: '/contact' },
                { label: 'Privacy policy', url: '/privacy' },
                { label: 'Terms of use', url: '/terms' },
              ],
            },
          ]

  return (
    <footer className="bg-[#071E2B] text-white border-t border-[#12364A] mt-16">
      <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-24 md:pb-10 space-y-10">
        <FooterNewsletterGate locale={locale} />

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="space-y-3 lg:col-span-2">
            <Link
              href="/"
              className="inline-flex items-center gap-2.5 text-white font-display font-bold tracking-[0.06em] text-base"
            >
              <img
                src="/brand/icon-dark.svg"
                alt=""
                width={28}
                height={28}
                aria-hidden="true"
              />
              <span>ZAWADI HOMES</span>
            </Link>
            <p className="text-sm text-[#B7C8D2] max-w-sm leading-relaxed">{tagline}</p>
            <div className="text-sm text-[#D4E1E8] space-y-1 pt-1">
              <p>
                {address} · {hoursSummary}
              </p>
              <p className="flex flex-wrap gap-x-4 gap-y-1">
                <a
                  href={getGenericWhatsAppUrl(whatsappNumber, locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-white underline underline-offset-4 decoration-white/30"
                >
                  WhatsApp: {callNumber}
                </a>
                <a
                  href={`mailto:${email}`}
                  className="hover:text-white underline underline-offset-4 decoration-white/30"
                >
                  {email}
                </a>
              </p>
            </div>
            {(instagramUrl || tiktokUrl) && (
              <div className="flex items-center gap-4 pt-2 text-sm text-[#D4E1E8]">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline underline-offset-4"
                  >
                    Instagram
                  </a>
                )}
                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-white underline underline-offset-4"
                  >
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          {columns.slice(0, 2).map((col: any, idx: number) => (
            <div key={idx} className="space-y-3">
              <div className="font-display font-semibold text-xs uppercase tracking-wider text-[#8AA6B8]">
                {col.title}
              </div>
              <ul className="space-y-2 text-sm text-[#D4E1E8]">
                {(col.links || []).map((lnk: any, lIdx: number) => (
                  <li key={lIdx}>
                    <Link
                      href={(lnk.url || '/') as any}
                      className="hover:text-white transition-colors duration-150"
                    >
                      {lnk.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="pt-6 border-t border-[#12364A] flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-[#9FB7C7]">
          <span className="font-semibold uppercase tracking-wider text-[#8AA6B8]">
            {isFr ? 'Recherches populaires :' : 'Popular searches:'}
          </span>
          <Link href={{ pathname: '/properties', query: { category: 'rent' } }} className="hover:text-white">
            {isFr ? 'À louer' : 'For Rent'}
          </Link>
          <Link href={{ pathname: '/properties', query: { category: 'sale' } }} className="hover:text-white">
            {isFr ? 'À vendre' : 'For Sale'}
          </Link>
          <Link href={{ pathname: '/properties', query: { type: 'apartment' } }} className="hover:text-white">
            {isFr ? 'Appartements' : 'Apartments'}
          </Link>
          <Link href={{ pathname: '/properties', query: { type: 'house' } }} className="hover:text-white">
            {isFr ? 'Maisons' : 'Houses'}
          </Link>
          <Link href={{ pathname: '/properties', query: { type: 'commercial' } }} className="hover:text-white">
            {isFr ? 'Commercial' : 'Commercial'}
          </Link>
          <Link href={{ pathname: '/properties', query: { type: 'land' } }} className="hover:text-white">
            {isFr ? 'Terrains' : 'Land'}
          </Link>
        </div>

        <div className="pt-6 border-t border-[#12364A] flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs text-[#8AA6B8]">
          <span>
            {navigation?.footerText || 'ZAWADI HOMES · Kigali, Rwanda · zawa.rw'}
          </span>
          <div className="flex items-center gap-4">
            <Link href="/privacy" className="hover:text-white transition-colors">
              {isFr ? 'Confidentialité' : 'Privacy'}
            </Link>
            <Link href="/terms" className="hover:text-white transition-colors">
              {isFr ? 'Conditions' : 'Terms'}
            </Link>
          </div>
        </div>
      </div>
    </footer>
  )
}
