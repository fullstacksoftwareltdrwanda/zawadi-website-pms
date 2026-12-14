'use client'

import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Link } from '@/i18n/routing'
import { MapPin } from 'lucide-react'
import { formatCurrency, type CurrencyCode } from '@/lib/currency'
import 'maplibre-gl/dist/maplibre-gl.css'

export interface MapPinItem {
  id: string | number
  slug: string
  reference?: string
  title: string
  lat: number
  lng: number
  price?: number
  currency?: CurrencyCode
  pricePeriod?: string
  category?: string
  locationText?: string
  thumbUrl?: string | null
}

export interface MapViewProps {
  pins: MapPinItem[]
  centreLat?: number
  centreLng?: number
  zoom?: number
  locale?: string
  heightClass?: string
  showTextList?: boolean
}

export function MapViewClient({
  pins,
  centreLat = -1.9441,
  centreLng = 30.0619,
  zoom = 12,
  locale = 'en',
  heightClass = 'h-[420px]',
  showTextList = true,
}: MapViewProps) {
  const isFr = locale === 'fr'
  const containerRef = useRef<HTMLDivElement | null>(null)
  const [selectedPin, setSelectedPin] = useState<MapPinItem | null>(null)
  const [mapReady, setMapReady] = useState(false)

  const pinsKey = useMemo(
    () => pins.map((p) => `${p.id}:${p.lat}:${p.lng}`).join('|'),
    [pins]
  )
  const pinsRef = useRef(pins)
  pinsRef.current = pins

  useEffect(() => {
    if (!containerRef.current) return
    let mapInstance: any = null
    let cancelled = false

    const init = async () => {
      try {
        const maplibregl = await import('maplibre-gl')
        if (cancelled || !containerRef.current) return

        const activePins = pinsRef.current
        const initialLat = activePins[0]?.lat ?? centreLat
        const initialLng = activePins[0]?.lng ?? centreLng

        mapInstance = new maplibregl.Map({
          container: containerRef.current,
          style: 'https://tiles.openfreemap.org/styles/liberty',
          center: [initialLng, initialLat],
          zoom: activePins.length === 1 ? 14 : zoom,
        })

        mapInstance.addControl(new maplibregl.NavigationControl(), 'top-right')

        for (const pin of activePins) {
          const markerEl = document.createElement('button')
          markerEl.type = 'button'
          markerEl.setAttribute('aria-label', pin.title)
          markerEl.style.width = '28px'
          markerEl.style.height = '28px'
          markerEl.style.borderRadius = '9999px'
          markerEl.style.backgroundColor = '#0F3B4C'
          markerEl.style.border = '3px solid #C9A66B'
          markerEl.style.cursor = 'pointer'
          markerEl.style.boxShadow = '0 2px 8px rgba(15, 59, 76, 0.35)'

          markerEl.addEventListener('click', (e) => {
            e.stopPropagation()
            setSelectedPin(pin)
          })

          new maplibregl.Marker({ element: markerEl })
            .setLngLat([pin.lng, pin.lat])
            .addTo(mapInstance)
        }

        if (activePins.length > 1) {
          const bounds = new maplibregl.LngLatBounds()
          activePins.forEach((p) => bounds.extend([p.lng, p.lat]))
          mapInstance.fitBounds(bounds, { padding: 48, maxZoom: 14 })
        }

        setMapReady(true)
      } catch {
        setMapReady(false)
      }
    }

    init()

    return () => {
      cancelled = true
      if (mapInstance) {
        mapInstance.remove()
      }
    }
  }, [pinsKey, centreLat, centreLng, zoom])

  return (
    <div className="space-y-4">
      <div
        className={`relative w-full ${heightClass} rounded-[16px] overflow-hidden border border-border bg-canvas`}
      >
        <div ref={containerRef} className="w-full h-full" />

        {!mapReady && (
          <div className="absolute inset-0 flex items-center justify-center bg-canvas/85 text-sm text-muted pointer-events-none">
            {isFr ? 'Chargement de la carte de Kigali…' : 'Loading Kigali map…'}
          </div>
        )}

        {selectedPin && (
          <div className="absolute bottom-4 left-4 right-4 sm:right-auto sm:w-80 bg-surface border border-border rounded-[14px] p-3.5 shadow-md z-10 flex items-center gap-3">
            {selectedPin.thumbUrl ? (
              <img
                src={selectedPin.thumbUrl}
                alt={selectedPin.title}
                className="w-16 h-16 rounded-[10px] object-cover shrink-0 bg-canvas"
              />
            ) : (
              <div className="w-16 h-16 rounded-[10px] bg-canvas flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5 text-primary" />
              </div>
            )}
            <div className="min-w-0 flex-1 space-y-1">
              <div className="text-sm font-display font-semibold text-ink truncate">
                {selectedPin.title}
              </div>
              {selectedPin.price ? (
                <div className="text-xs font-semibold text-primary">
                  {formatCurrency(selectedPin.price, selectedPin.currency || 'RWF', locale)}
                </div>
              ) : null}
              <div className="flex items-center gap-3 pt-0.5">
                {selectedPin.slug ? (
                  <Link
                    href={{ pathname: '/properties/[slug]', params: { slug: selectedPin.slug } } as any}
                    className="text-xs font-medium text-primary hover:underline"
                  >
                    {isFr ? 'Voir le bien' : 'View property'}
                  </Link>
                ) : null}
                <button
                  type="button"
                  onClick={() => setSelectedPin(null)}
                  className="text-xs text-muted hover:text-ink cursor-pointer"
                >
                  {isFr ? 'Fermer' : 'Close'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Section 10.8: Maps have a text alternative listing properties in the same view */}
      {showTextList && pins.length > 0 && (
        <div className="bg-surface border border-border rounded-[12px] p-4 space-y-2">
          <div className="text-xs font-semibold uppercase tracking-wider text-muted">
            {isFr ? 'Emplacements sur la carte' : 'Locations shown on map'}
          </div>
          <ul className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2 text-sm">
            {pins.map((p) => (
              <li key={String(p.id)} className="flex items-center justify-between gap-2">
                {p.slug ? (
                  <Link
                    href={{ pathname: '/properties/[slug]', params: { slug: p.slug } } as any}
                    className="text-primary hover:underline truncate"
                  >
                    {p.title} {p.locationText ? `(${p.locationText})` : ''}
                  </Link>
                ) : (
                  <span className="text-ink truncate">{p.title}</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  )
}
