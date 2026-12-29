import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { EntranceVideoPlayer } from './EntranceVideoPlayer'
import { HomeSearch } from './HomeSearch'

export function HomeEntranceHero({
  locale,
  districts,
  whatsappUrl,
  heroVideoUrl,
  heading,
  text,
}: {
  locale: string
  districts: Array<{ id: string | number; name: string; slug: string }>
  whatsappUrl: string
  heroVideoUrl?: string | null
  eyebrow?: string | null
  heading?: string | null
  text?: string | null
  primaryButtonText?: string | null
  primaryButtonUrl?: string | null
  secondaryButtonText?: string | null
  secondaryButtonUrl?: string | null
}) {
  const isFr = locale === 'fr'

  const heroHeading =
    heading ||
    (isFr ? 'Au-delà de la propriété. Bâtir un héritage.' : 'Beyond Property. Building Legacy.')

  const heroSubline =
    text ||
    (isFr
      ? 'Maisons, appartements, terrains et projets neufs à Kigali et partout au Rwanda.'
      : 'Homes, apartments, land, and developments across Kigali and Rwanda.')

  return (
    <section className="relative bg-[#0A2A3B] text-white border-b border-[#12364A]">
      <div aria-hidden="true" className="arch-grid-dark absolute inset-0 pointer-events-none" />

      <div className="relative z-10 max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-10 sm:pt-14 sm:pb-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
          <div className="lg:col-span-7 space-y-5">
            <h1 className="zawa-hero-stagger font-display font-bold tracking-[-0.02em] text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] text-white">
              {heroHeading}
            </h1>

            <p className="zawa-hero-stagger zawa-delay-1 text-base sm:text-lg leading-relaxed text-[#D4E1E8] max-w-xl">
              {heroSubline}
            </p>

            <div className="zawa-hero-stagger zawa-delay-2 flex flex-wrap items-center gap-3 pt-1">
              <Link
                href="/properties"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[8px] bg-surface px-6 py-2.5 text-[15px] font-semibold text-primary hover:bg-accent-soft transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]"
              >
                <span>{isFr ? 'Voir les biens' : 'Browse properties'}</span>
                <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              </Link>

              <a
                href={whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[8px] border border-white/30 px-5 py-2.5 text-[15px] font-medium text-white hover:bg-white/10 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>

          <div className="lg:col-span-5 zawa-hero-stagger zawa-delay-2">
            <EntranceVideoPlayer
              src={heroVideoUrl || undefined}
              locale={locale}
            />
          </div>
        </div>

        <div className="mt-8 sm:mt-10 zawa-hero-stagger zawa-delay-3">
          <HomeSearch locale={locale} districts={districts} />
        </div>
      </div>
    </section>
  )
}
