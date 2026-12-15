'use client'

import React, { useState } from 'react'
import { ChevronLeft, ChevronRight, Images } from 'lucide-react'
import { Link } from '@/i18n/routing'
import { ResponsiveImage } from './ResponsiveImage'
import { StatusBadge } from './StatusBadge'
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
    <div className="relative aspect-[16/10] w-full bg-canvas overflow-hidden">
      <Link href={href} className="block w-full h-full">
        <ResponsiveImage
          media={activeMedia}
          altFallback={count > 1 ? `${altFallback} (${safeIdx + 1}/${count})` : altFallback}
          className="w-full h-full rounded-none border-0"
          imgClassName={`group-hover:scale-[1.03] transition-transform duration-300 ${
            isSingleTallFlyer ? 'object-[50%_10%]' : 'object-center'
          } ${isUnavailable ? 'grayscale-[25%]' : ''}`}
        />
      </Link>

      {/* Top badges */}
      <div className="pointer-events-none absolute top-3 left-3 flex flex-wrap gap-1.5 z-10">
        <StatusBadge status={status} locale={locale} elevated />
      </div>
      <span className="pointer-events-none absolute top-3 right-3 z-10 px-3 py-1 rounded-full text-xs font-semibold bg-surface/95 backdrop-blur-sm text-primary border border-border shadow-sm">
        {categoryLabel}
      </span>

      {/* Multi-slide arrow controls positioned outside <Link> (no nested-interactive controls) */}
      {count > 1 && (
        <>
          <button
            type="button"
            onClick={goPrev}
            aria-label={isFr ? 'Photo précédente du bien' : 'Previous property photo'}
            className="absolute left-2.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-surface/90 hover:bg-surface text-ink border border-border/80 flex items-center justify-center shadow-md opacity-95 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronLeft className="w-5 h-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={goNext}
            aria-label={isFr ? 'Photo suivante du bien' : 'Next property photo'}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 z-20 h-11 w-11 rounded-full bg-surface/90 hover:bg-surface text-ink border border-border/80 flex items-center justify-center shadow-md opacity-95 md:opacity-0 md:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
          >
            <ChevronRight className="w-5 h-5" aria-hidden="true" />
          </button>

          {/* Bottom slide indicators & photo count */}
          <div className="pointer-events-none absolute inset-x-3 bottom-2.5 z-10 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1 bg-[#082430]/75 backdrop-blur-sm px-2 py-1 rounded-full">
              {slides.slice(0, 6).map((_, i) => (
                <span
                  key={i}
                  aria-hidden="true"
                  className={`h-1.5 rounded-full transition-all ${
                    i === safeIdx ? 'w-4 bg-[#C9A66B]' : 'w-1.5 bg-white/55'
                  }`}
                />
              ))}
              {count > 6 && (
                <span className="text-[10px] font-medium text-white/85 pl-0.5">+{count - 6}</span>
              )}
            </div>

            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#082430]/80 backdrop-blur-sm text-[11px] font-medium text-white">
              <Images className="w-3 h-3 text-[#C9A66B]" aria-hidden="true" />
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
