import React from 'react'

export default function AdminLogo() {
  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '8px' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
        <img src="/brand/icon.svg" alt="ZAWADI HOMES" width={40} height={40} />
        <span
          style={{
            fontWeight: 700,
            fontSize: '18px',
            letterSpacing: '0.08em',
            color: '#0F3B4C',
          }}
        >
          ZAWADI HOMES
        </span>
      </div>
      <span style={{ fontSize: '12px', color: '#5F6B73' }}>Control Room · Private Admin</span>
    </div>
  )
}
