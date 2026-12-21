'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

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
    <div className="relative w-full max-w-[400px] lg:ml-auto">
      <div className="relative aspect-[16/10] sm:aspect-[4/5] w-full rounded-[12px] overflow-hidden bg-[#071E2B] border border-white/15">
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
              : 'Residence walkthrough video in Kigali'
          }
          className="w-full h-full object-cover object-center scale-[1.18]"
        >
          <track
            kind="captions"
            src="/videos/entrance-captions.vtt"
            srcLang="en"
            label="Architectural walkthrough captions"
          />
        </video>

        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#071E2B]/90 via-[#071E2B]/35 to-transparent"
        />

        {/* Place playback controls at top-right so bottom area remains uncluttered on mobile */}
        <div className="absolute top-3 right-3 flex items-center gap-2 z-10">
          <button
            type="button"
            onClick={togglePlay}
            aria-label={
              isPlaying
                ? isFr
                  ? 'Mettre la vidéo en pause'
                  : 'Pause video'
                : isFr
                  ? 'Lire la vidéo'
                  : 'Play video'
            }
            className="h-10 w-10 rounded-[8px] bg-[#071E2B]/90 hover:bg-[#0F3B4C] text-white border border-white/25 flex items-center justify-center transition-colors duration-150 active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isPlaying ? (
              <Pause className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Play className="w-4 h-4 translate-x-[1px]" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleMute}
            aria-label={
              isMuted
                ? isFr
                  ? 'Activer le son de la vidéo'
                  : 'Unmute video'
                : isFr
                  ? 'Couper le son de la vidéo'
                  : 'Mute video'
            }
            className="h-10 w-10 rounded-[8px] bg-[#071E2B]/90 hover:bg-[#0F3B4C] text-white border border-white/25 flex items-center justify-center transition-colors duration-150 active:translate-y-[1px] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {isMuted ? (
              <VolumeX className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <Volume2 className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
          </button>
        </div>

        <div className="absolute inset-x-3 bottom-3 pointer-events-none">
          <div className="text-[11px] font-semibold uppercase tracking-[0.12em] text-white/80">
            ZAWADI HOMES
          </div>
          <div className="font-display font-medium text-sm text-white">
            {isFr ? 'Kigali · Visite guidée' : 'Kigali · Property tour'}
          </div>
        </div>
      </div>
    </div>
  )
}
