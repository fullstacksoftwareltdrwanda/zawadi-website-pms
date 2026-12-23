import React from 'react'
import type { Metadata } from 'next'
import { inter } from '@/app/fonts'
import './control-room.css'

export const metadata: Metadata = {
  title: 'Control Room · ZAWADI HOMES',
  robots: { index: false, follow: false },
  icons: [{ rel: 'icon', type: 'image/svg+xml', url: '/brand/icon.svg' }],
}

export default function ControlRoomRootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body>{children}</body>
    </html>
  )
}
