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
  // Auto-detect orientation so portrait videos never over-zoom and landscape videos fill edge-to-edge
  const [isPortrait, setIsPortrait] = useState<boolean>(true)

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
        .catch(() => setIsPlaying(false))
    }
  }, [src])

  const handleMetadata = (e: React.SyntheticEvent<HTMLVideoElement>) => {
    const v = e.currentTarget
    if (v.videoWidth > 0 && v.videoHeight > 0) {
      setIsPortrait(v.videoHeight > v.videoWidth)
    }
  }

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
      {/* Layer 1: Soft ambient full-bleed backdrop so there are never flat black bars */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#071E2B]"
      >
        <img
          src={poster}
          alt=""
          className="absolute inset-0 w-full h-full object-cover object-center scale-110 blur-2xl opacity-45"
        />
        <div className="absolute inset-0 bg-[#071E2B]/55" />

        {/* Layer 2: Uncropped crisp moving video — landscape fills edge-to-edge, portrait glides seamlessly on the right stage */}
        {isPortrait ? (
          <div className="absolute inset-0 flex items-center justify-center lg:justify-end lg:pr-[6%] xl:pr-[10%]">
            <div
              className="relative h-full w-full max-w-[520px] sm:max-w-[560px] lg:w-auto lg:max-w-none lg:aspect-[9/16] flex items-center justify-center"
              style={{
                WebkitMaskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
                maskImage:
                  'linear-gradient(to right, transparent 0%, black 14%, black 86%, transparent 100%)',
              }}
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
                onLoadedMetadata={handleMetadata}
                onPlaying={() => setIsPlaying(true)}
                onPause={() => setIsPlaying(false)}
                aria-label={
                  isFr ? 'Vidéo de bienvenue ZAWADI HOMES' : 'ZAWADI HOMES welcome video'
                }
                className="h-full w-full object-contain object-center opacity-100"
              >
                <track
                  kind="captions"
                  src="/videos/entrance-captions.vtt"
                  srcLang="en"
                  label="Architectural walkthrough captions"
                />
              </video>
            </div>
          </div>
        ) : (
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
            onLoadedMetadata={handleMetadata}
            onPlaying={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            aria-label={
              isFr ? 'Vidéo de bienvenue ZAWADI HOMES' : 'ZAWADI HOMES welcome video'
            }
            className="absolute inset-0 w-full h-full object-cover object-center opacity-100"
          >
            <track
              kind="captions"
              src="/videos/entrance-captions.vtt"
              srcLang="en"
              label="Architectural walkthrough captions"
            />
          </video>
        )}

        {/* Restrained cool-navy readability vignette on left side & bottom edge */}
        <div className="absolute inset-0 bg-gradient-to-r from-[#071E2B]/90 via-[#071E2B]/55 lg:via-[#071E2B]/35 to-[#071E2B]/20" />
        <div className="absolute inset-0 bg-gradient-to-t from-[#071E2B]/75 via-transparent to-[#071E2B]/25" />
      </div>

      {/* Play/Pause + Sound controls: top-right on mobile (avoids FAB), bottom-right on desktop */}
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
