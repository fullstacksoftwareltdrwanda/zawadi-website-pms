'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play, Volume2, VolumeX } from 'lucide-react'

export function EntranceVideoPlayer({
  src = '/videos/entrance-walkthrough.mp4',
  poster = '/videos/entrance-hero-poster.jpg',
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
    setIsMuted(true)
    const playPromise = vid.play()
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise
        .then(() => setIsPlaying(true))
        .catch(() => {
          setIsPlaying(false)
        })
    }
  }, [src])

  const togglePlay = () => {
    const vid = videoRef.current
    if (!vid) return
    if (vid.paused) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => setIsPlaying(false))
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
    if (!nextMuted && vid.paused) {
      vid
        .play()
        .then(() => setIsPlaying(true))
        .catch(() => {})
    }
  }

  return (
    <>
      {/* Full-screen looping background video — always visible on top of poster */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#071E2B]"
      >
        <video
          key={src}
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted={isMuted}
          loop
          playsInline
          preload="auto"
          onPlaying={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          aria-label={
            isFr
              ? 'Vidéo de bienvenue ZAWADI HOMES'
              : 'ZAWADI HOMES welcome video'
          }
          className="absolute inset-0 w-full h-full object-cover object-center opacity-100 scale-[1.34] sm:scale-100"
        >
          <track
            kind="captions"
            src="/videos/entrance-captions.vtt"
            srcLang="en"
            label="Architectural walkthrough captions"
          />
        </video>

        {/* Subtle directional scrim: keeps the full video bright & vivid while text stays readable */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#071E2B]/80 via-[#071E2B]/20 to-[#071E2B]/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071E2B]/60 via-transparent to-transparent" />
      </div>

      {/* Clear Play/Pause + Sound (Mute/Unmute) controls: top-right on mobile (avoids FAB), bottom-right on desktop */}
      <div className="absolute top-4 right-4 sm:top-auto sm:bottom-8 sm:right-8 z-20 flex items-center gap-2">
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
          className="h-10 px-3.5 rounded-full bg-[#071E2B]/75 hover:bg-[#071E2B]/95 text-white border border-white/30 inline-flex items-center gap-2 text-xs font-semibold tracking-wide transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isPlaying ? (
            <>
              <Pause className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden sm:inline">{isFr ? 'Pause' : 'Pause'}</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4 translate-x-[1px]" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden sm:inline">{isFr ? 'Lire' : 'Play'}</span>
            </>
          )}
        </button>

        <button
          type="button"
          onClick={toggleMute}
          aria-label={
            isMuted
              ? isFr
                ? 'Activer le son'
                : 'Unmute video'
              : isFr
                ? 'Couper le son'
                : 'Mute video'
          }
          className="h-10 px-3.5 rounded-full bg-[#071E2B]/75 hover:bg-[#071E2B]/95 text-white border border-white/30 inline-flex items-center gap-2 text-xs font-semibold tracking-wide transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isMuted ? (
            <>
              <VolumeX className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden sm:inline">{isFr ? 'Activer le son' : 'Sound off'}</span>
            </>
          ) : (
            <>
              <Volume2 className="w-4 h-4" strokeWidth={1.9} aria-hidden="true" />
              <span className="hidden sm:inline">{isFr ? 'Son activé' : 'Sound on'}</span>
            </>
          )}
        </button>
      </div>
    </>
  )
}
