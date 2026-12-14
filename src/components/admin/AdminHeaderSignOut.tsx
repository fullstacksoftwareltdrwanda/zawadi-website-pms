'use client'

import React from 'react'

export default function AdminHeaderSignOut() {
  const handleSignOut = async () => {
    await fetch('/api/users/logout', { method: 'POST', credentials: 'include' }).catch(() => {})
    window.location.href = '/zawa/admin/login'
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
      <a
        href="/"
        target="_blank"
        rel="noopener noreferrer"
        style={{
          fontSize: '13px',
          color: '#0F3B4C',
          textDecoration: 'none',
          padding: '6px 12px',
          border: '1px solid #E3E7E4',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF',
          fontWeight: 500,
        }}
      >
        View Website
      </a>
      <a
        href="/zawa/admin/account"
        style={{
          fontSize: '13px',
          color: '#0F3B4C',
          textDecoration: 'none',
          padding: '6px 12px',
          border: '1px solid #E3E7E4',
          borderRadius: '8px',
          backgroundColor: '#FFFFFF',
          fontWeight: 500,
        }}
      >
        Account
      </a>
      <button
        type="button"
        onClick={handleSignOut}
        style={{
          fontSize: '13px',
          color: '#FFFFFF',
          backgroundColor: '#0F3B4C',
          border: 'none',
          borderRadius: '8px',
          padding: '6px 12px',
          cursor: 'pointer',
          fontWeight: 500,
        }}
      >
        Sign out
      </button>
    </div>
  )
}
