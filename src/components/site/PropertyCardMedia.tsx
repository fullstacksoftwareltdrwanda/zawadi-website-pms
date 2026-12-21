'use client'

import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { ResponsiveImage } from './ResponsiveImage'
import { StatusBadge } from './StatusBadge'
import { ZawaBadge } from '@/components/ui/badge'
import { extractMediaSources } from '@/lib/media-utils'

export function PropertyCardMedia({
  gallery,
  href,
  altFallback,
  status,
  categoryLabel,
  locale = 'en',
  isUnavailable = false,
}: {
  gallery: Array<{ id?: string; photo: any }>
  href: any
  altFallback: string
  status: string
  categoryLabel: string
  locale?: string
  isUnavailable?: boolean
}) {
  const isFr = locale === 'fr'
  const slides = Array.isArray(gallery) ? gallery.filter((g) => g?.photo) : []
  const [activeIndex, setActiveIndex] = useState(0)
  const count = slides.length
  const safeIdx = count > 0 ? Math.min(activeIndex, count - 1) : 0
  const activeMedia = slides[safeIdx]?.photo ?? null
  const activeMeta = extractMediaSources(activeMedia, altFallback)
  const isSingleTallFlyer = count === 1 && Boolean(activeMeta && activeMeta.height > activeMeta.width)

  const goPrev = () => {
    if (count <= 1) return
    setActiveIndex((i) => (i - 1 + count) % count)
  }

  const goNext = () => {
    if (count <= 1) return
    setActiveIndex((i) => (i + 1) % count)
  }

  return (
    <div className="relative aspect-[4/3] w-full bg-canvas overflow-hidden">
      <Link href={href} className="block w-full h-full">
        <ResponsiveImage
          media={activeMedia}
          altFallback={count > 1 ? `${altFallback} (${safeIdx + 1}/${count})` : altFallback}
          className="w-full h-full rounded-none border-0"
          imgClassName={`group-hover:scale-[1.03] transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            isSingleTallFlyer ? 'object-[50%_10%]' : 'object-center'
          } ${isUnavailable ? 'grayscale-[25%]' : ''}`}
        />
      </Link>

      {/* Top solid badges (no blur) */}
      <div className="pointer-events-none absolute top-3 left-3 z-10">
        <StatusBadge status={status} locale={locale} elevated />
      </div>
      <div className="pointer-events-none absolute top-3 right-3 z-10">
        <ZawaBadge tone="solid-dark">{categoryLabel}</ZawaBadge>
      </div>

      {/* Carousel controls outside <Link> */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={isFr ? 'Photo précédente du bien' : 'Previous property photo'}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-[8px] bg-surface hover:bg-canvas text-ink border border-border flex items-center justify-center shadow-sm opacity-95 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 cursor-pointer"
          >
            <ChevronLeft className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label={isFr ? 'Photo suivante du bien' : 'Next property photo'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 h-10 w-10 rounded-[8px] bg-surface hover:bg-canvas text-ink border border-border flex items-center justify-center shadow-sm opacity-95 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity duration-150 cursor-pointer"
          >
            <ChevronRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
          </button>

          {/* Position dots and counter on bottom-right so bottom-left ZAWADI HOMES watermark remains clear */}
          <div className="pointer-events-none absolute bottom-2.5 right-2.5 z-10 flex items-center gap-1.5">
            <div className="flex items-center gap-1 bg-[#071E2B]/85 px-2 py-1 rounded-[6px]">
              {slides.slice(0, 6).map((_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`h-1.5 rounded-full transition-all duration-150 ${
                    i === safeIdx ? 'w-3.5 bg-white' : 'w-1.5 bg-white/45'
                  }`}
                />
              ))}
              {count > 6 && (
                <span className="text-[10px] font-medium text-white/90 pl-0.5">+{count - 6}</span>
              )}
            </div>

            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-[6px] bg-[#071E2B]/85 text-[11px] font-medium text-white tabular-nums">
              <Images className="w-3 h-3" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {safeIdx + 1}/{count}
              </span>
            </span>
          </div>
        </>
      )}
    </div>
  )
}
