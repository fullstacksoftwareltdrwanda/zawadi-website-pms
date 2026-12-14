import React from 'react'
import Image from 'next/image'
import { Link } from '@/i18n/routing'
import { NewsletterForm } from './NewsletterForm'
import { getGenericWhatsAppUrl } from '@/lib/whatsapp'
import { formatOpeningHoursSummary } from '@/lib/hours'

export function SiteFooter({
  locale,
  settings,
  navigation,
}: {
  locale: string
  settings?: any
  navigation?: any
}) {
  const isFr = locale === 'fr'
  const addressText = settings?.addressText || 'Kigali, Rwanda'
  const callNumber = settings?.callNumber || '+250 788 211 515'
  const whatsappNumber = settings?.whatsappNumber || '250788211515'
  const email = settings?.email || 'info@zawa.rw'
  const instagramUrl = settings?.instagramUrl?.trim()
  const tiktokUrl = settings?.tiktokUrl?.trim()
  const hoursSummary = formatOpeningHoursSummary(settings?.openingHours, locale)
  const tagline = isFr
    ? settings?.taglineFr || 'Au-delà de la propriété. Bâtir un héritage.'
    : settings?.taglineEn || 'Beyond Property. Building Legacy.'

  const columns =
    Array.isArray(navigation?.footerColumns) && navigation.footerColumns.length > 0
      ? navigation.footerColumns
      : [
          {
            title: isFr ? 'Entreprise' : 'Company',
            links: [
              { label: isFr ? 'À propos' : 'About', url: '/about' },
              { label: 'Services', url: '/services' },
              { label: isFr ? 'Développements' : 'Developments', url: '/developments' },
            ],
          },
          {
            title: isFr ? 'Visiteurs' : 'Visitors',
            links: [
              { label: isFr ? 'Biens' : 'Properties', url: '/properties' },
              { label: isFr ? 'Frais' : 'Fees', url: '/fees' },
              { label: 'Contact', url: '/contact' },
            ],
          },
          {
            title: isFr ? 'Informations légales' : 'Legal',
            links: [
              { label: isFr ? 'Confidentialité' : 'Privacy', url: '/privacy' },
              { label: isFr ? 'Conditions' : 'Terms', url: '/terms' },
            ],
          },
        ]

  return (
    <footer className="bg-surface border-t border-border mt-20 pt-16 pb-12 relative">
      <div className="absolute inset-x-0 top-0 h-[2px] bg-gradient-to-r from-transparent via-accent/60 to-transparent" aria-hidden="true" />
      <div className="max-w-[1200px] mx-auto px-6 lg:px-10 space-y-12">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10 pb-12 border-b border-border">
          {/* Brand Col */}
          <div className="space-y-4 lg:col-span-2">
            <div className="flex items-center gap-3">
              <Image src="/brand/icon.svg" alt="ZAWADI HOMES" width={36} height={36} />
              <span className="font-display font-bold text-lg text-primary tracking-[0.08em]">
                ZAWADI HOMES
              </span>
            </div>
            <p className="text-sm text-muted max-w-sm">{tagline}</p>
            <div className="text-sm text-muted space-y-1.5 pt-1">
              <p>{addressText}</p>
              <p>{hoursSummary}</p>
              <p>
                <a href={`tel:${callNumber.replace(/\s+/g, '')}`} className="hover:text-primary">
                  {callNumber}
                </a>
                {' · '}
                <a
                  href={getGenericWhatsAppUrl(whatsappNumber, locale)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-primary"
                >
                  WhatsApp
                </a>
              </p>
              <p>
                <a href={`mailto:${email}`} className="hover:text-primary">
                  {email}
                </a>
              </p>
            </div>

            {(instagramUrl || tiktokUrl) && (
              <div className="flex flex-wrap gap-2 pt-2">
                {instagramUrl && (
                  <a
                    href={instagramUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center px-3.5 rounded-[10px] border border-border text-xs font-medium text-ink hover:border-primary hover:text-primary"
                  >
                    Instagram
                  </a>
                )}
                {tiktokUrl && (
                  <a
                    href={tiktokUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-[40px] items-center px-3.5 rounded-[10px] border border-border text-xs font-medium text-ink hover:border-primary hover:text-primary"
                  >
                    TikTok
                  </a>
                )}
              </div>
            )}
          </div>

          {columns.slice(0, 3).map((col: any, idx: number) => (
            <div key={idx}>
              <h2 className="font-semibold text-ink text-xs uppercase tracking-wider mb-4">
                {col.title}
              </h2>
              <ul className="space-y-2.5 text-sm">
                {(col.links || []).map((link: any, lIdx: number) => (
                  <li key={lIdx}>
                    <Link href={link.url as any} className="text-muted hover:text-primary transition-colors">
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="bg-canvas border border-border rounded-[16px] p-6 sm:p-8 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-1 max-w-md">
            <h3 className="font-display font-semibold text-lg text-primary">
              {isFr ? 'Recevez les nouvelles annonces par e-mail' : 'Get new listings by email'}
            </h3>
            <p className="text-xs text-muted">
              {isFr
                ? 'Nous vous enverrons d’abord un lien de confirmation.'
                : 'We’ll send a confirmation link first.'}
            </p>
          </div>
          <div className="w-full lg:max-w-md">
            <NewsletterForm locale={locale} compact />
          </div>
        </div>

        <div className="text-center text-xs text-muted">
          {navigation?.footerText ||
            `ZAWADI HOMES · ${addressText} · ${email} · ${callNumber}`}
        </div>
      </div>
    </footer>
  )
}
