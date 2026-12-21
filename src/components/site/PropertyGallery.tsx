'use client'

import React, { useState, useCallback, useEffect } from 'react'
import { ChevronLeft, ChevronRight, Expand } from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { ZawaModal } from '@/components/ui/primitives'
import { extractMediaSources } from '@/lib/media-utils'

export function PropertyGallery({
  gallery,
  altBase,
  locale = 'en',
}: {
  gallery: Array<{ id?: string; photo: any }>
  altBase: string
  locale?: string
}) {
  const isFr = locale === 'fr'
  const items = Array.isArray(gallery) ? gallery.filter((g) => g?.photo) : []
  const [activeIndex, setActiveIndex] = useState(0)
  const [lightboxOpen, setLightboxOpen] = useState(false)

  const count = items.length

  const prev = useCallback(() => {
    if (count <= 1) return
    setActiveIndex((i) => (i - 1 + count) % count)
  }, [count])

  const next = useCallback(() => {
    if (count <= 1) return
    setActiveIndex((i) => (i + 1) % count)
  }, [count])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') prev()
      else if (e.key === 'ArrowRight') next()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [prev, next])

  if (count === 0) {
    return (
      <div className="aspect-[16/10] w-full rounded-[14px] overflow-hidden">
        <ResponsiveImage media={null} altFallback={altBase} className="w-full h-full" />
      </div>
    )
  }

  const currentMedia = items[activeIndex]?.photo
  const currentMeta = extractMediaSources(currentMedia, altBase)
  const isTallSingleBanner = Boolean(currentMeta && currentMeta.height > currentMeta.width)

  return (
    <div className="space-y-3">
      <div
        className={`relative w-full rounded-[16px] overflow-hidden bg-stone/40 border border-border group ${
          isTallSingleBanner && count === 1
            ? 'aspect-[4/5] max-h-[760px]'
            : 'aspect-[16/10]'
        }`}
      >
        <ResponsiveImage
          media={currentMedia}
          altFallback={`${altBase} (${activeIndex + 1})`}
          sizes="(max-width: 1024px) 100vw, 66vw"
          priority={activeIndex === 0}
          className="w-full h-full"
          imgClassName={isTallSingleBanner ? 'object-contain bg-stone/35' : 'object-cover'}
        />

        <button
          type="button"
          onClick={() => setLightboxOpen(true)}
          aria-label={isFr ? 'Agrandir la photo' : 'Open full-screen gallery'}
          className="absolute bottom-3 right-3 min-h-[40px] px-3 py-1.5 rounded-[8px] bg-surface text-ink border border-border text-xs font-medium inline-flex items-center gap-1.5 shadow-sm hover:bg-canvas transition-colors duration-150 cursor-pointer"
        >
          <Expand className="w-4 h-4" strokeWidth={1.75} />
          <span>
            {activeIndex + 1} / {count}
          </span>
        </button>

        {count > 1 && (
          <>
            <button
              type="button"
              onClick={prev}
              aria-label={isFr ? 'Photo précédente' : 'Previous photo'}
              className="absolute left-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-[8px] bg-surface text-ink border border-border flex items-center justify-center shadow-sm hover:bg-canvas transition-colors duration-150 cursor-pointer"
            >
              <ChevronLeft className="w-5 h-5" strokeWidth={1.75} />
            </button>
            <button
              type="button"
              onClick={next}
              aria-label={isFr ? 'Photo suivante' : 'Next photo'}
              className="absolute right-3 top-1/2 -translate-y-1/2 h-10 w-10 rounded-[8px] bg-surface text-ink border border-border flex items-center justify-center shadow-sm hover:bg-canvas transition-colors duration-150 cursor-pointer"
            >
              <ChevronRight className="w-5 h-5" />
            </button>
          </>
        )}
      </div>

      {count > 1 && (
        <div className="flex gap-2.5 overflow-x-auto pb-1">
          {items.map((item, idx) => (
            <button
              key={item.id || idx}
              type="button"
              onClick={() => setActiveIndex(idx)}
              aria-label={`${isFr ? 'Afficher photo' : 'Show photo'} ${idx + 1}`}
              aria-current={idx === activeIndex ? 'true' : undefined}
              className={`relative shrink-0 w-24 h-16 rounded-[10px] overflow-hidden border-2 transition-all cursor-pointer ${
                idx === activeIndex ? 'border-primary ring-2 ring-primary/20' : 'border-border opacity-80 hover:opacity-100'
              }`}
            >
              <ResponsiveImage
                media={item.photo}
                altFallback={`${altBase} ${idx + 1}`}
                sizes="120px"
                className="w-full h-full"
              />
            </button>
          ))}
        </div>
      )}

      <ZawaModal
        open={lightboxOpen}
        onOpenChange={setLightboxOpen}
        title={`${altBase} (${activeIndex + 1} / ${count})`}
      >
        <div className="space-y-4">
          <div className="relative aspect-[16/10] w-full rounded-[12px] overflow-hidden bg-canvas">
            <ResponsiveImage
              media={currentMedia}
              altFallback={`${altBase} (${activeIndex + 1})`}
              sizes="95vw"
              priority
              className="w-full h-full"
              imgClassName="object-contain bg-ink/5"
            />
          </div>
          {count > 1 && (
            <div className="flex items-center justify-between gap-4">
              <button
                type="button"
                onClick={prev}
                className="min-h-[44px] px-4 py-2 rounded-[10px] border border-border bg-surface text-ink text-sm font-medium inline-flex items-center gap-1.5 hover:bg-canvas cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" />
                {isFr ? 'Précédent' : 'Previous'}
              </button>
              <button
                type="button"
                onClick={next}
                className="min-h-[44px] px-4 py-2 rounded-[10px] border border-border bg-surface text-ink text-sm font-medium inline-flex items-center gap-1.5 hover:bg-canvas cursor-pointer"
              >
                {isFr ? 'Suivant' : 'Next'}
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </ZawaModal>
    </div>
  )
}
