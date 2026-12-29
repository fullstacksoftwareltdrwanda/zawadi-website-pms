import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react'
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
    <>
      {/* 1. Full-screen entrance video hero */}
      <section className="relative isolate overflow-hidden bg-[#071E2B] text-white h-[calc(100svh-64px)] min-h-[540px] max-h-[920px] flex items-end">
        <EntranceVideoPlayer
          src={heroVideoUrl || '/videos/entrance-walkthrough.mp4'}
          locale={locale}
        />

        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pb-10 sm:pb-14 sm:pr-56">
          <div className="max-w-2xl space-y-4">
            <h1 className="zawa-hero-stagger font-display font-bold tracking-[-0.025em] text-4xl sm:text-5xl lg:text-[60px] leading-[1.05] text-white">
              {heroHeading}
            </h1>

            <p className="zawa-hero-stagger zawa-delay-1 text-base sm:text-lg leading-relaxed text-[#EEF4F7] max-w-xl">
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
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[8px] bg-[#071E2B]/55 border border-white/45 px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#071E2B]/85 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]"
              >
                <MessageCircle className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
                <span>WhatsApp</span>
              </a>
            </div>
          </div>
        </div>

        {/* Subtle centered cue to scroll down to search */}
        <a
          href="#property-search"
          aria-label={isFr ? 'Descendre vers la recherche' : 'Scroll to search'}
          className="hidden md:inline-flex absolute bottom-5 left-1/2 -translate-x-1/2 z-20 h-9 w-9 rounded-full border border-white/30 bg-[#071E2B]/50 hover:bg-[#071E2B]/80 text-white/90 items-center justify-center transition-colors duration-150"
        >
          <ChevronDown className="w-4 h-4" strokeWidth={2} aria-hidden="true" />
        </a>
      </section>

      {/* 2. Tabbed Property Search Panel cleanly below the full-screen video */}
      <section
        id="property-search"
        className="bg-canvas border-b border-border py-8 sm:py-10"
      >
        <div className="max-w-[1200px] mx-auto px-4 sm:px-6 lg:px-8">
          <HomeSearch locale={locale} districts={districts} />
        </div>
      </section>
    </>
  )
}
