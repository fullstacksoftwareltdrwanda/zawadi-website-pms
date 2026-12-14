import React from 'react'
import { cn } from '@/lib/cn'

const ASSETS = {
  villa: {
    avif: '/images/hero-villa.avif',
    webp: '/images/hero-villa.webp',
    width: 1024,
    height: 652,
  },
  skyline: {
    avif: '/images/hero-skyline.avif',
    webp: '/images/hero-skyline.webp',
    width: 1024,
    height: 682,
  },
} as const

export function ArchitecturalBackdrop({
  variant,
  priority = false,
  className,
  imgClassName,
}: {
  variant: keyof typeof ASSETS
  priority?: boolean
  className?: string
  imgClassName?: string
}) {
  const asset = ASSETS[variant]

  return (
    <picture
      aria-hidden="true"
      className={cn('pointer-events-none select-none block overflow-hidden', className)}
    >
      <source type="image/avif" srcSet={asset.avif} />
      <source type="image/webp" srcSet={asset.webp} />
      <img
        src={asset.webp}
        alt=""
        width={asset.width}
        height={asset.height}
        loading={priority ? 'eager' : 'lazy'}
        fetchPriority={priority ? 'high' : 'auto'}
        decoding={priority ? 'sync' : 'async'}
        className={cn('w-full h-full object-cover', imgClassName)}
      />
    </picture>
  )
}
