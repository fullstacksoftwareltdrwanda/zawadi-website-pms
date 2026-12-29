import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, MessageCircle } from 'lucide-react'
import { EntranceVideoPlayer } from './EntranceVideoPlayer'
import { HomeSearch } from './HomeSearch'

export function HomeEntranceHero({
  locale,
  districts,
  whatsappUrl,
  heading,
  text,
}: {
  locale: string
  districts: Array<{ id: string | number; name: string; slug: string }>
  whatsappUrl: string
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
    <section className="relative isolate overflow-hidden bg-[#071E2B] text-white border-b border-[#12364A] min-h-[560px] lg:min-h-[620px] flex flex-col justify-between">
      {/* Full-bleed motion video & poster background */}
      <EntranceVideoPlayer locale={locale} />

      {/* Foreground editorial content + search panel above the fold */}
      <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-14 pb-10 sm:pt-20 sm:pb-12 flex-1 flex flex-col justify-between gap-10">
        <div className="max-w-2xl space-y-5 pr-10">
          <h1 className="zawa-hero-stagger font-display font-bold tracking-[-0.025em] text-4xl sm:text-5xl lg:text-[56px] leading-[1.06] text-white">
            {heroHeading}
          </h1>

          <p className="zawa-hero-stagger zawa-delay-1 text-base sm:text-lg leading-relaxed text-[#E3EDF2] max-w-xl">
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
              className="min-h-[44px] inline-flex items-center gap-2 rounded-[8px] bg-[#071E2B]/45 border border-white/40 px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#071E2B]/75 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]"
            >
              <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>

        {/* Tabbed property search bar anchored right inside the hero above the fold */}
        <div className="zawa-hero-stagger zawa-delay-2 w-full">
          <HomeSearch locale={locale} districts={districts} />
        </div>
      </div>
    </section>
  )
}
