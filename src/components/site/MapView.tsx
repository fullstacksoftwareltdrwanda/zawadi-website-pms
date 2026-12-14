'use client'

import React from 'react'
import dynamic from 'next/dynamic'
import type { MapPinItem, MapViewProps } from './MapViewClient'

export type { MapPinItem, MapViewProps }

const DynamicMapView = dynamic(
  () => import('./MapViewClient').then((mod) => mod.MapViewClient),
  {
    ssr: false,
    loading: () => (
      <div className="w-full h-[340px] rounded-[16px] border border-border bg-canvas flex items-center justify-center text-sm text-muted">
        Loading map…
      </div>
    ),
  }
)

export function MapView(props: MapViewProps) {
  return <DynamicMapView {...props} />
}
