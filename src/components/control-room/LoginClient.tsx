'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock } from 'lucide-react'

export default function LoginClient() {
  const router = useRouter()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError('')
    if (!email.trim() || !password) {
      setError('Enter your email and password.')
      return
    }
    setLoading(true)
    try {
      const res = await fetch('/api/users/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email: email.trim(), password }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.errors?.[0]?.message || json?.message || 'Invalid email or password.')
        return
      }
      if (json?.user?.mustChangePassword) {
        router.push('/zawa/admin/settings?forcePassword=1')
      } else {
        router.push('/zawa/admin')
      }
      router.refresh()
    } catch {
      setError('Could not reach the server. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="cr-login-page">
      <div className="cr-login-card">
        <div className="cr-login-brand">
          <img src="/brand/icon.svg" alt="" width={30} height={30} aria-hidden="true" />
          <span>ZAWADI HOMES</span>
        </div>
        <p className="cr-login-sub">Sign in to manage your website and properties.</p>

        {error && (
          <div role="alert" className="zawa-alert zawa-alert--danger">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="zawa-field">
            <label className="zawa-label" htmlFor="cr-login-email">
              Email
            </label>
            <input
              id="cr-login-email"
              type="email"
              autoComplete="email"
              className="zawa-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="admin@zawa.rw"
              required
            />
          </div>

          <div className="zawa-field">
            <label className="zawa-label" htmlFor="cr-login-password">
              Password
            </label>
            <input
              id="cr-login-password"
              type="password"
              autoComplete="current-password"
              className="zawa-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter password"
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            className="zawa-admin-primary-btn zawa-full"
            style={{ minHeight: 42, marginTop: 6 }}
          >
            <Lock size={15} strokeWidth={1.75} aria-hidden="true" />
            <span>{loading ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>
      </div>
    </main>
  )
}
