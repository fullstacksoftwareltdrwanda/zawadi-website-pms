import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, ChevronDown, MessageCircle } from 'lucide-react'
import { EntranceVideoPlayer } from './EntranceVideoPlayer'
import { HomeSearch } from './HomeSearch'

function renderEditorialHeading(raw: string) {
  // Split two-sentence taglines cleanly for refined editorial weight & tone contrast
  const match = raw.match(/^([^.!?]+[.!?])\s+(.+)$/)
  if (!match) {
    return <span className="font-semibold text-white">{raw}</span>
  }
  return (
    <>
      <span className="block font-medium text-[#D2E4ED] text-[0.72em] tracking-[-0.01em] mb-1.5">
        {match[1]}
      </span>
      <span className="block font-bold text-white tracking-[-0.025em]">
        {match[2]}
      </span>
    </>
  )
}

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
      {/* 1. Full-screen adaptive cinema video hero */}
      <section className="relative isolate overflow-hidden bg-[#071E2B] text-white h-[calc(100svh-64px)] min-h-[560px] max-h-[860px] flex items-end lg:items-center">
        <EntranceVideoPlayer
          src={heroVideoUrl || '/videos/entrance-walkthrough.mp4'}
          locale={locale}
        />

        <div className="relative z-10 max-w-[1200px] w-full mx-auto px-4 sm:px-6 lg:px-8 pt-20 pb-12 lg:py-12">
          <div className="max-w-[540px] space-y-6 border-l border-white/25 pl-5 sm:pl-7">
            <div className="zawa-hero-stagger flex items-center gap-3">
              <span aria-hidden="true" className="inline-block w-7 h-px bg-[#8EC3DA]" />
              <span className="text-[11px] font-semibold uppercase tracking-[0.22em] text-[#B9D6E4]">
                Kigali · Rwanda
              </span>
            </div>

            <h1 className="zawa-hero-stagger font-display text-4xl sm:text-5xl lg:text-[52px] leading-[1.08]">
              {renderEditorialHeading(heroHeading)}
            </h1>

            <p className="zawa-hero-stagger zawa-delay-1 text-[15px] sm:text-base leading-relaxed text-[#DCE8EE] max-w-md">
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
                className="min-h-[44px] inline-flex items-center gap-2 rounded-[8px] bg-[#071E2B]/55 border border-white/40 px-5 py-2.5 text-[15px] font-medium text-white hover:bg-[#071E2B]/85 transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.22,1,0.36,1)] active:translate-y-[1px]"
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
          className="hidden md:inline-flex absolute bottom-6 left-1/2 -translate-x-1/2 z-20 h-9 w-9 rounded-full border border-white/30 bg-[#071E2B]/50 hover:bg-[#071E2B]/80 text-white/90 items-center justify-center transition-colors duration-150"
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
