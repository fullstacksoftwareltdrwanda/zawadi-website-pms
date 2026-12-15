import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight, Building2, MessageCircle, ShieldCheck } from 'lucide-react'
import { EntranceVideoPlayer } from './EntranceVideoPlayer'
import { HomeSearch } from './HomeSearch'
import { ArchitecturalBackdrop } from './ArchitecturalBackdrop'

export function HomeEntranceHero({
  locale,
  districts = [],
  whatsappUrl,
  eyebrow,
  heading,
  text,
  primaryButtonText,
  primaryButtonUrl,
  secondaryButtonText,
  secondaryButtonUrl,
  videoSrc = '/videos/entrance-walkthrough.mp4',
}: {
  locale: string
  districts?: any[]
  whatsappUrl: string
  eyebrow?: string | null
  heading: string
  text?: string | null
  primaryButtonText?: string | null
  primaryButtonUrl?: string | null
  secondaryButtonText?: string | null
  secondaryButtonUrl?: string | null
  videoSrc?: string
}) {
  const isFr = locale === 'fr'
  const secondaryHref = secondaryButtonUrl || whatsappUrl
  const secondaryExternal = secondaryHref.startsWith('http')

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-[#07202B] via-[#0F3B4C] to-[#144A5E] text-white pt-10 pb-14 md:pt-14 md:pb-16 border-b border-border">
      {/* Subtle architectural villa silhouette & fine gold grid texture */}
      <ArchitecturalBackdrop
        variant="villa"
        priority
        className="absolute inset-0 w-full h-full opacity-18 mix-blend-luminosity"
        imgClassName="object-cover object-center"
      />
      <div
        aria-hidden="true"
        className="arch-grid-dark absolute inset-0 opacity-65 pointer-events-none"
      />
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#07202B]/75 via-[#0F3B4C]/80 to-[#07202B]/92 pointer-events-none"
      />

      <div className="relative z-10 max-w-[1200px] mx-auto px-6 lg:px-10 space-y-10 md:space-y-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center">
          {/* Entrance editorial copy & actions (left) */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-white/10 backdrop-blur-md border border-[#C9A66B]/40 px-4 py-1.5 text-xs font-semibold tracking-wide text-[#F3E7CC]">
              <span className="w-2 h-2 rounded-full bg-[#C9A66B]" aria-hidden="true" />
              <span>
                {eyebrow ||
                  (isFr
                    ? 'Kigali & Rwanda · Biens d’exception et gestion immobilière'
                    : 'Kigali & Rwanda · Curated Properties & Advisory')}
              </span>
            </div>

            <h1 className="font-display font-bold tracking-[-0.025em] text-4xl sm:text-5xl lg:text-[56px] text-white leading-[1.05]">
              {heading}
            </h1>

            {text && (
              <p className="text-base sm:text-lg text-white/88 leading-relaxed max-w-xl">
                {text}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                href={(primaryButtonUrl || '/properties') as any}
                className="min-h-[48px] inline-flex items-center gap-2 bg-[#FFFFFF] text-[#0F3B4C] px-7 py-3 rounded-[10px] text-[15px] font-semibold hover:bg-[#EFE5D3] shadow-md transition-all"
              >
                <span>
                  {primaryButtonText || (isFr ? 'Voir les biens' : 'Browse properties')}
                </span>
                <ArrowRight className="w-4 h-4" aria-hidden="true" />
              </Link>

              <Link
                href="/developments"
                className="min-h-[48px] inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-[#C9A66B]/55 text-white px-6 py-3 rounded-[10px] text-[15px] font-medium hover:bg-white/18 transition-colors"
              >
                <Building2 className="w-4 h-4 text-[#C9A66B]" aria-hidden="true" />
                <span>{isFr ? 'Projets en cours' : 'In-progress developments'}</span>
              </Link>

              <a
                href={secondaryHref}
                target={secondaryExternal ? '_blank' : undefined}
                rel={secondaryExternal ? 'noopener noreferrer' : undefined}
                className="min-h-[48px] inline-flex items-center gap-2 text-[#F3E7CC] hover:text-white px-3 py-2 text-sm font-medium underline-offset-4 hover:underline transition-colors"
              >
                <MessageCircle className="w-4 h-4 text-[#C9A66B]" aria-hidden="true" />
                <span>
                  {secondaryButtonText ||
                    (isFr ? 'Écrivez-nous sur WhatsApp' : 'Message us on WhatsApp')}
                </span>
              </a>
            </div>

            {/* Key trust strip inside dark architectural hero */}
            <div className="pt-4 border-t border-white/15 grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs text-white/85">
              <div className="flex items-center gap-2">
                <ShieldCheck className="w-4 h-4 text-[#C9A66B] shrink-0" aria-hidden="true" />
                <span>
                  {isFr
                    ? 'Villas & appartements vérifiés à Kigali'
                    : 'Verified villas & suites in Kigali'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C9A66B] shrink-0" aria-hidden="true" />
                <span>
                  {isFr
                    ? 'Tarifs transparents en RWF & USD'
                    : 'Clear upfront RWF & USD pricing'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#8CC5C2] shrink-0" aria-hidden="true" />
                <span>
                  {isFr
                    ? 'Accompagnement direct sur WhatsApp'
                    : 'Direct WhatsApp advisory & viewings'}
                </span>
              </div>
            </div>
          </div>

          {/* First entrance video showcase (right) */}
          <div className="lg:col-span-5">
            <EntranceVideoPlayer src={videoSrc} locale={locale} />
          </div>
        </div>

        {/* Elevated frosted search dock */}
        <div>
          <HomeSearch locale={locale} districts={districts} />
        </div>
      </div>
    </section>
  )
}
