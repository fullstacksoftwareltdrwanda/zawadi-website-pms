'use client'

import React, { useEffect, useRef, useState } from 'react'
import { cn } from '@/lib/cn'

export function MotionReveal({
  children,
  className,
}: {
  children: React.ReactNode
  className?: string
}) {
  const ref = useRef<HTMLDivElement | null>(null)
  const [animateIn, setAnimateIn] = useState(false)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      return
    }

    // Only animate sections that start below the initial viewport fold once scrolled into view.
    const rect = el.getBoundingClientRect()
    if (rect.top <= window.innerHeight * 0.95) {
      return
    }

    let hasSeenInitialOutOfView = false
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (!entry.isIntersecting) {
            hasSeenInitialOutOfView = true
          } else if (hasSeenInitialOutOfView || window.scrollY > 10) {
            setAnimateIn(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.08 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div ref={ref} className={cn(animateIn && 'zawa-section-enter', className)}>
      {children}
    </div>
  )
}
