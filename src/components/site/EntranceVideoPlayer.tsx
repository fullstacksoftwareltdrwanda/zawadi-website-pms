'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX, Sparkles } from 'lucide-react'

export function EntranceVideoPlayer({
  src = '/videos/entrance-walkthrough.mp4',
  poster = '/videos/entrance-poster.jpg',
  locale = 'en',
}: {
  src?: string
  poster?: string
  locale?: string
}) {
  const isFr = locale === 'fr'
  const videoRef = useRef<HTMLVideoElement | null>(null)
  const [isPlaying, setIsPlaying] = useState(true)
  const [isMuted, setIsMuted] = useState(true)

  useEffect(() => {
    const vid = videoRef.current
    if (!vid) return

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    if (reducedMotion) {
      vid.pause()
      setIsPlaying(false)
      return
    }

    vid.muted = true
    const playPromise = vid.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false)
      })
    }
  }, [])

  const togglePlay = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused) {
      vid.play().then(() => setIsPlaying(true)).catch(() => setIsPlaying(false))
    } else {
      vid.pause()
      setIsPlaying(false)
    }
  }

  const toggleMute = () => {
    const vid = videoRef.current
    if (!vid) return
    const nextMuted = !vid.muted
    vid.muted = nextMuted
    setIsMuted(nextMuted)
  }

  return (
    <div className="relative mx-auto w-full max-w-[390px] lg:max-w-[420px]">
      {/* Subtle architectural outer gold hairline offset frame */}
      <div
        aria-hidden="true"
        className="hidden sm:block absolute -inset-3 rounded-[28px] border border-[#C9A66B]/30 pointer-events-none"
      />

      <div className="relative aspect-[3/4] sm:aspect-[4/5] w-full rounded-[22px] overflow-hidden bg-[#061A22] border border-white/15 shadow-[0_28px_72px_rgba(0,0,0,0.45)]">
        {/* Slight zoom crops the letterbox bars baked inside the source clip while keeping full interior framing */}
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted={isMuted}
          loop
          playsInline
          preload="metadata"
          aria-label={
            isFr
              ? 'Visite vidéo d’une résidence moderne à Kigali'
              : 'Evening architectural walkthrough tour in Kigali'
          }
          className="w-full h-full object-cover object-center scale-[1.22]"
        >
          <track
            kind="captions"
            src="/videos/entrance-captions.vtt"
            srcLang="en"
            label="Architectural walkthrough captions"
          />
        </video>

        {/* Soft architectural vignette for crisp button and label contrast */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-[#061A22]/85 via-[#061A22]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-[#061A22]/92 via-[#061A22]/55 to-transparent"
        />

        {/* Top signature label */}
        <div className="absolute top-3.5 left-3.5 right-3.5 flex items-center justify-between gap-2 pointer-events-none">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#061A22]/80 backdrop-blur-md border border-[#C9A66B]/40 text-[11px] font-semibold tracking-wide text-[#F3E7CC]">
            <Sparkles className="w-3.5 h-3.5 text-[#C9A66B]" aria-hidden="true" />
            <span>{isFr ? 'VISITE EN VIDÉO · KIGALI' : 'ENTRANCE TOUR · KIGALI'}</span>
          </span>
        </div>

        {/* Bottom caption + accessible playback controls */}
        <div className="absolute inset-x-3.5 bottom-3.5 flex items-end justify-between gap-3">
          <div className="space-y-0.5 pointer-events-none">
            <div className="text-[11px] uppercase tracking-[0.12em] font-semibold text-[#F3E7CC]">
              ZAWADI HOMES
            </div>
            <div className="font-display font-semibold text-sm sm:text-base text-white leading-snug">
              {isFr ? 'Architecture & intérieurs de Kigali' : 'Kigali Signature Residences'}
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={togglePlay}
              aria-label={
                isPlaying
                  ? isFr
                    ? 'Mettre la vidéo en pause'
                    : 'Pause entrance video'
                  : isFr
                    ? 'Lire la vidéo'
                    : 'Play entrance video'
              }
              className="h-11 w-11 rounded-full bg-[#061A22]/85 hover:bg-[#0F3B4C] text-white border border-white/25 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A66B]"
            >
              {isPlaying ? (
                <Pause className="w-4 h-4" aria-hidden="true" />
              ) : (
                <Play className="w-4 h-4 translate-x-[1px]" aria-hidden="true" />
              )}
            </button>

            <button
              type="button"
              onClick={toggleMute}
              aria-label={
                isMuted
                  ? isFr
                    ? 'Activer le son de la vidéo'
                    : 'Unmute entrance video'
                  : isFr
                    ? 'Couper le son de la vidéo'
                    : 'Mute entrance video'
              }
              className="h-11 w-11 rounded-full bg-[#061A22]/85 hover:bg-[#0F3B4C] text-white border border-white/25 flex items-center justify-center backdrop-blur-md transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#C9A66B]"
            >
              {isMuted ? (
                <VolumeX className="w-4 h-4 text-[#F3E7CC]" aria-hidden="true" />
              ) : (
                <Volume2 className="w-4 h-4 text-[#C9A66B]" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
