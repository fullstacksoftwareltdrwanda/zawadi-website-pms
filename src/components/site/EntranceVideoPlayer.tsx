'use client'

import React, { useEffect, useRef, useState } from 'react'
import { Pause, Play } from 'lucide-react'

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
  const [videoReady, setVideoReady] = useState(false)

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
      vid
        .play()
        .then(() => {
          setIsPlaying(true)
          setVideoReady(true)
        })
        .catch(() => setIsPlaying(false))
    } else {
      vid.pause()
      setIsPlaying(false)
    }
  }

  return (
    <>
      {/* Full-bleed motion backdrop (instant crisp poster with slow Ken Burns drift) */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 overflow-hidden bg-[#071E2B]"
      >
        <img
          src={poster}
          alt=""
          className={`absolute inset-0 w-full h-full object-cover object-center ${
            isPlaying ? 'zawa-ken-burns' : ''
          }`}
        />

        {/* Real walkthrough video layered cleanly full-bleed (fades in once playing/decodable) */}
        <video
          ref={videoRef}
          src={src}
          poster={poster}
          autoPlay
          muted
          loop
          playsInline
          preload="metadata"
          onCanPlay={() => setVideoReady(true)}
          onPlaying={() => {
            setVideoReady(true)
            setIsPlaying(true)
          }}
          aria-hidden="true"
          tabIndex={-1}
          className={`absolute inset-0 w-full h-full object-cover object-center transition-opacity duration-[900ms] ease-[cubic-bezier(0.22,1,0.36,1)] ${
            videoReady ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <track
            kind="captions"
            src="/videos/entrance-captions.vtt"
            srcLang="en"
            label="Architectural walkthrough captions"
          />
        </video>

        {/* Cool maritime-navy editorial scrims for razor-sharp WCAG AA white text contrast */}
        <div className="absolute inset-0 bg-gradient-to-b from-[#071E2B]/70 via-[#071E2B]/45 to-[#071E2B]/85" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#071E2B]/75 via-[#071E2B]/35 to-transparent" />
      </div>

      {/* Single minimal background motion toggle tucked in the top-right corner */}
      <div className="absolute top-4 right-4 sm:top-5 sm:right-6 z-20">
        <button
          type="button"
          onClick={togglePlay}
          aria-label={
            isPlaying
              ? isFr
                ? 'Mettre la vidéo d’arrière-plan en pause'
                : 'Pause background video'
              : isFr
                ? 'Lire la vidéo d’arrière-plan'
                : 'Play background video'
          }
          className="h-9 w-9 rounded-full bg-[#071E2B]/65 hover:bg-[#071E2B]/90 text-white/90 hover:text-white border border-white/25 flex items-center justify-center transition-colors duration-150 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
        >
          {isPlaying ? (
            <Pause className="w-3.5 h-3.5" strokeWidth={2} aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 translate-x-[1px]" strokeWidth={2} aria-hidden="true" />
          )}
        </button>
      </div>
    </>
  )
}
