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
  const [revealed, setRevealed] = useState(true)

  useEffect(() => {
    const el = ref.current
    if (!el || typeof window === 'undefined') return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion || typeof IntersectionObserver === 'undefined') {
      setRevealed(true)
      return
    }

    // Only animate elements that start below the initial fold
    const rect = el.getBoundingClientRect()
    if (rect.top <= window.innerHeight * 0.95) {
      setRevealed(true)
      return
    }

    setRevealed(false)
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          if (entry.isIntersecting) {
            setRevealed(true)
            observer.disconnect()
            break
          }
        }
      },
      { threshold: 0.15 }
    )

    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return (
    <div
      ref={ref}
      className={cn(
        revealed ? 'transition-transform duration-300 ease-out translate-y-0' : 'translate-y-3',
        className
      )}
    >
      {children}
    </div>
  )
}
