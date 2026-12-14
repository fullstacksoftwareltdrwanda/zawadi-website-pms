'use client'

import React from 'react'

export default function SubscribersExportButton() {
  return (
    <div style={{ marginBottom: '12px' }}>
      <a
        href="/api/admin/subscribers.csv"
        download="zawadi-subscribers.csv"
        style={{
          display: 'inline-block',
          backgroundColor: '#0F3B4C',
          color: '#FFFFFF',
          padding: '8px 14px',
          borderRadius: '8px',
          fontSize: '13px',
          fontWeight: 500,
          textDecoration: 'none',
        }}
      >
        Export CSV
      </a>
    </div>
  )
}
