import React from 'react'

export function EmailShellPreview({
  title,
  children,
  footerNote,
  unsubscribeUrl,
  unsubscribeLabel,
}: {
  title: string
  children: React.ReactNode
  footerNote?: string
  unsubscribeUrl?: string
  unsubscribeLabel?: string
}) {
  return (
    <div style={{ backgroundColor: '#F6F7F5', padding: '32px 16px', fontFamily: 'Inter, Arial, sans-serif' }}>
      <div
        style={{
          maxWidth: '580px',
          margin: '0 auto',
          backgroundColor: '#FFFFFF',
          border: '1px solid #E3E7E4',
          borderRadius: '16px',
          padding: '32px',
          color: '#1E2A32',
        }}
      >
        <div style={{ marginBottom: '20px', fontWeight: 700, fontSize: '15px', letterSpacing: '0.08em', color: '#0F3B4C' }}>
          ZAWADI HOMES
        </div>
        <h1 style={{ margin: '0 0 16px 0', fontSize: '20px', color: '#0F3B4C' }}>{title}</h1>
        <div style={{ fontSize: '15px', lineHeight: 1.6 }}>{children}</div>
        <hr style={{ border: 'none', borderTop: '1px solid #E3E7E4', margin: '28px 0 16px 0' }} />
        <div style={{ fontSize: '12px', color: '#5F6B73', lineHeight: 1.5 }}>
          {footerNote && <p style={{ margin: '0 0 8px 0' }}>{footerNote}</p>}
          {unsubscribeUrl && (
            <p style={{ margin: '0 0 8px 0' }}>
              <a href={unsubscribeUrl} style={{ color: '#0F3B4C' }}>
                {unsubscribeLabel || 'Unsubscribe'}
              </a>
            </p>
          )}
          <p style={{ margin: 0 }}>ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw</p>
        </div>
      </div>
    </div>
  )
}
