import React from 'react'
import { extractMediaSources } from '@/lib/media-utils'
import { cn } from '@/lib/cn'

export function ResponsiveImage({
  media,
  altFallback,
  sizes = '(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw',
  priority = false,
  className,
  imgClassName,
}: {
  media: any
  altFallback: string
  sizes?: string
  priority?: boolean
  className?: string
  imgClassName?: string
}) {
  const sources = extractMediaSources(media, altFallback)

  if (!sources) {
    return (
      <div
        className={cn(
          'flex items-center justify-center bg-canvas border border-border rounded-[14px] text-primary/35',
          className
        )}
        role="img"
        aria-label={altFallback}
      >
        <img src="/brand/icon.svg" alt="" className="w-16 h-16 opacity-35" />
      </div>
    )
  }

  return (
    <picture className={cn('block overflow-hidden', className)}>
      {sources.avifSrcSet && (
        <source type="image/avif" srcSet={sources.avifSrcSet} sizes={sizes} />
      )}
      {sources.webpSrcSet && (
        <source type="image/webp" srcSet={sources.webpSrcSet} sizes={sizes} />
      )}
      <img
        src={sources.fallbackUrl}
        alt={sources.alt}
        width={sources.width}
        height={sources.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        className={cn('w-full h-full object-cover', imgClassName)}
      />
    </picture>
  )
}
