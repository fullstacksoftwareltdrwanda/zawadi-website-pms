'use client'

import React, { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Lock, RotateCcw, Save, Upload } from 'lucide-react'

export interface SettingsInitialData {
  name: string
  email: string
  callNumber: string
  whatsappNumber: string
  addressText: string
  taglineEn: string
  taglineFr: string
  instagramUrl: string
  tiktokUrl: string
  heroVideoUrl: string
  rwfPerUsd: number
  defaultVisitFee: number
  watermarkEnabled: boolean
  watermarkPosition: 'bottom-left' | 'bottom-right'
  watermarkWidthPercent: number
  adminRecipients: string
  instantVisitAlerts: boolean
  dailyDigestEnabled: boolean
  accountName: string
  accountEmail: string
  mustChangePassword: boolean
}

export default function SettingsClient({
  initialData,
  forcePasswordBanner = false,
}: {
  initialData: SettingsInitialData
  forcePasswordBanner?: boolean
}) {
  const router = useRouter()
  const [form, setForm] = useState(initialData)
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [pwSaving, setPwSaving] = useState(false)
  const [pwError, setPwError] = useState('')
  const [pwSuccess, setPwSuccess] = useState('')

  const [videoUploading, setVideoUploading] = useState(false)
  const [videoError, setVideoError] = useState('')
  const [videoSuccess, setVideoSuccess] = useState('')

  const uploadHeroVideo = async (file: File | null) => {
    if (!file) return
    setVideoError('')
    setVideoSuccess('')
    if (file.size > 60 * 1024 * 1024) {
      setVideoError('Video must be 60 MB or smaller.')
      return
    }
    setVideoUploading(true)
    try {
      const fd = new FormData()
      fd.append('video', file)
      const res = await fetch('/api/admin/hero-video', {
        method: 'POST',
        credentials: 'include',
        body: fd,
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setVideoError(json?.error || 'Could not upload video.')
        return
      }
      setForm((prev) => ({ ...prev, heroVideoUrl: json.heroVideoUrl || '' }))
      setVideoSuccess('Welcome background video updated. Refresh the website to see it live.')
      router.refresh()
    } finally {
      setVideoUploading(false)
    }
  }

  const resetHeroVideo = async () => {
    if (!window.confirm('Reset the homepage background video back to the default video?')) return
    setVideoUploading(true)
    setVideoError('')
    setVideoSuccess('')
    try {
      const res = await fetch('/api/admin/hero-video', {
        method: 'DELETE',
        credentials: 'include',
      })
      if (res.ok) {
        setForm((prev) => ({ ...prev, heroVideoUrl: '' }))
        setVideoSuccess('Reset to default welcome video.')
        router.refresh()
      } else {
        const json = await res.json().catch(() => null)
        setVideoError(json?.error || 'Could not reset video.')
      }
    } finally {
      setVideoUploading(false)
    }
  }

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3500)
  }

  const saveSettings = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(form),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save settings.')
        return
      }
      notify('Settings saved.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const saveAccount = async () => {
    setSaving(true)
    setError('')
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'updateAccount',
          name: form.accountName,
          email: form.accountEmail,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not update profile.')
        return
      }
      notify('Admin profile updated.')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const changePassword = async (e: React.FormEvent) => {
    e.preventDefault()
    setPwError('')
    setPwSuccess('')
    if (newPassword.length < 8) {
      setPwError('New password must be at least 8 characters long.')
      return
    }
    if (newPassword !== confirmPassword) {
      setPwError('New passwords do not match.')
      return
    }
    setPwSaving(true)
    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          action: 'changePassword',
          currentPassword,
          newPassword,
          confirmPassword,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setPwError(json?.error || 'Could not change password.')
        return
      }
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
      setPwSuccess('Password changed successfully.')
      setForm((prev) => ({ ...prev, mustChangePassword: false }))
      router.refresh()
    } finally {
      setPwSaving(false)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Settings</h1>
          <p className="zawa-admin-subtitle">
            Company contact details, rates, watermark, and your admin password
          </p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      {(forcePasswordBanner || form.mustChangePassword) && (
        <div className="zawa-alert zawa-alert--warning">
          Please change your initial password below before updating site settings.
        </div>
      )}

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      {/* Welcome Background Video Upload Card */}
      <div className="zawa-card zawa-form-card">
        <div className="zawa-form-section zawa-form-section--last">
          <div className="zawa-section-head">
            <div>
              <h2 className="zawa-section-title" style={{ marginBottom: 2 }}>
                Welcome Background Video
              </h2>
              <p className="zawa-muted">
                Full-screen video playing on the homepage. Landscape 16:9 MP4 (H.264) or WebM recommended, max 60 MB.
              </p>
            </div>
            {form.heroVideoUrl && (
              <button
                type="button"
                className="zawa-btn-secondary zawa-btn-sm"
                disabled={videoUploading}
                onClick={resetHeroVideo}
              >
                <RotateCcw size={13} />
                <span>Reset default</span>
              </button>
            )}
          </div>

          {videoError && <div className="zawa-alert zawa-alert--danger">{videoError}</div>}
          {videoSuccess && <div className="zawa-alert zawa-alert--success">{videoSuccess}</div>}

          <div className="zawa-grid zawa-grid--12" style={{ alignItems: 'center' }}>
            <div className="zawa-col-6">
              <div
                style={{
                  borderRadius: 10,
                  overflow: 'hidden',
                  border: '1px solid #DCE3E7',
                  background: '#071E2B',
                  aspectRatio: '16 / 9',
                }}
              >
                <video
                  key={form.heroVideoUrl || 'default'}
                  src={form.heroVideoUrl || '/videos/entrance-walkthrough.mp4'}
                  poster="/videos/entrance-hero-poster.jpg"
                  controls
                  muted
                  playsInline
                  style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                />
              </div>
            </div>
            <div className="zawa-col-6" style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div className="zawa-muted">
                Active video:{' '}
                <strong style={{ color: '#0F3B4C' }}>
                  {form.heroVideoUrl ? 'Custom uploaded video' : 'Default entrance video'}
                </strong>
              </div>
              <label className="zawa-upload-box" style={{ opacity: videoUploading ? 0.65 : 1 }}>
                <Upload size={16} />
                <span>
                  {videoUploading ? 'Uploading video...' : 'Upload new welcome video (MP4 / WebM)'}
                </span>
                <input
                  type="file"
                  accept=".mp4,.webm,.mov,video/mp4,video/webm,video/quicktime"
                  disabled={videoUploading || form.mustChangePassword}
                  style={{ display: 'none' }}
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null
                    uploadHeroVideo(f)
                    e.target.value = ''
                  }}
                />
              </label>
            </div>
          </div>
        </div>
      </div>

      <form onSubmit={saveSettings} className="zawa-card zawa-form-card">
        <div className="zawa-form-section">
          <h2 className="zawa-section-title">Contact &amp; Website Details</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-name">
                Company Name
              </label>
              <input
                id="set-name"
                className="zawa-input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-email">
                Public Email
              </label>
              <input
                id="set-email"
                type="email"
                className="zawa-input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-call">
                Phone Number (Displayed)
              </label>
              <input
                id="set-call"
                className="zawa-input"
                value={form.callNumber}
                onChange={(e) => setForm({ ...form, callNumber: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-wa">
                WhatsApp Number (digits only, e.g. 250788211515)
              </label>
              <input
                id="set-wa"
                className="zawa-input"
                value={form.whatsappNumber}
                onChange={(e) => setForm({ ...form, whatsappNumber: e.target.value })}
              />
            </div>
            <div className="zawa-col-12">
              <label className="zawa-label" htmlFor="set-addr">
                Office Address
              </label>
              <input
                id="set-addr"
                className="zawa-input"
                value={form.addressText}
                onChange={(e) => setForm({ ...form, addressText: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-tag-en">
                Tagline (English)
              </label>
              <input
                id="set-tag-en"
                className="zawa-input"
                value={form.taglineEn}
                onChange={(e) => setForm({ ...form, taglineEn: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-tag-fr">
                Tagline (French)
              </label>
              <input
                id="set-tag-fr"
                className="zawa-input"
                value={form.taglineFr}
                onChange={(e) => setForm({ ...form, taglineFr: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-ig">
                Instagram URL
              </label>
              <input
                id="set-ig"
                className="zawa-input"
                placeholder="https://instagram.com/..."
                value={form.instagramUrl}
                onChange={(e) => setForm({ ...form, instagramUrl: e.target.value })}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-tt">
                TikTok URL
              </label>
              <input
                id="set-tt"
                className="zawa-input"
                placeholder="https://tiktok.com/@..."
                value={form.tiktokUrl}
                onChange={(e) => setForm({ ...form, tiktokUrl: e.target.value })}
              />
            </div>
          </div>
        </div>

        <div className="zawa-form-section">
          <h2 className="zawa-section-title">Rates, Watermark &amp; Alerts</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="set-rate">
                RWF per 1 USD
              </label>
              <input
                id="set-rate"
                type="number"
                min={1}
                className="zawa-input"
                value={form.rwfPerUsd}
                onChange={(e) => setForm({ ...form, rwfPerUsd: Number(e.target.value) })}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="set-fee">
                Default Visit Charge (RWF)
              </label>
              <input
                id="set-fee"
                type="number"
                min={0}
                className="zawa-input"
                value={form.defaultVisitFee}
                onChange={(e) => setForm({ ...form, defaultVisitFee: Number(e.target.value) })}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="set-wm-pos">
                Watermark Corner
              </label>
              <select
                id="set-wm-pos"
                className="zawa-select"
                value={form.watermarkPosition}
                onChange={(e) =>
                  setForm({
                    ...form,
                    watermarkPosition: e.target.value as 'bottom-left' | 'bottom-right',
                  })
                }
              >
                <option value="bottom-left">Bottom Left</option>
                <option value="bottom-right">Bottom Right</option>
              </select>
            </div>
            <div className="zawa-col-12">
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={form.watermarkEnabled}
                  onChange={(e) => setForm({ ...form, watermarkEnabled: e.target.checked })}
                />
                <span>Show ZAWADI HOMES watermark on property &amp; development photos</span>
              </label>
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="set-alerts">
                Email Alert Recipients (comma separated)
              </label>
              <input
                id="set-alerts"
                className="zawa-input"
                value={form.adminRecipients}
                onChange={(e) => setForm({ ...form, adminRecipients: e.target.value })}
              />
            </div>
            <div className="zawa-col-6 zawa-checkbox-align" style={{ gap: 18, flexWrap: 'wrap' }}>
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={form.instantVisitAlerts}
                  onChange={(e) => setForm({ ...form, instantVisitAlerts: e.target.checked })}
                />
                <span>Instant visit email alerts</span>
              </label>
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={form.dailyDigestEnabled}
                  onChange={(e) => setForm({ ...form, dailyDigestEnabled: e.target.checked })}
                />
                <span>Daily summary email</span>
              </label>
            </div>
          </div>
        </div>

        <div className="zawa-form-footer">
          <button
            type="submit"
            disabled={saving || form.mustChangePassword}
            className="zawa-admin-primary-btn"
          >
            <Save size={15} />
            <span>{saving ? 'Saving...' : 'Save Settings'}</span>
          </button>
        </div>
      </form>

      {/* Admin Profile */}
      <div className="zawa-card zawa-form-card">
        <div className="zawa-form-section zawa-form-section--last">
          <h2 className="zawa-section-title">Admin Profile</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-5">
              <label className="zawa-label" htmlFor="acc-name">
                Display Name
              </label>
              <input
                id="acc-name"
                className="zawa-input"
                value={form.accountName}
                onChange={(e) => setForm({ ...form, accountName: e.target.value })}
              />
            </div>
            <div className="zawa-col-5">
              <label className="zawa-label" htmlFor="acc-email">
                Login Email
              </label>
              <input
                id="acc-email"
                type="email"
                className="zawa-input"
                value={form.accountEmail}
                onChange={(e) => setForm({ ...form, accountEmail: e.target.value })}
              />
            </div>
            <div className="zawa-col-2 zawa-align-end">
              <button
                type="button"
                className="zawa-btn-outline zawa-full"
                disabled={saving || form.mustChangePassword}
                onClick={saveAccount}
              >
                Update
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Change Password Card matching Elimo */}
      <form onSubmit={changePassword} className="zawa-card zawa-form-card">
        <div className="zawa-form-section">
          <h2 className="zawa-section-title">Change Password</h2>
          {pwError && <div className="zawa-alert zawa-alert--danger">{pwError}</div>}
          {pwSuccess && <div className="zawa-alert zawa-alert--success">{pwSuccess}</div>}
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="pw-current">
                Current Password
              </label>
              <input
                id="pw-current"
                type="password"
                className="zawa-input"
                autoComplete="current-password"
                value={currentPassword}
                onChange={(e) => setCurrentPassword(e.target.value)}
                required
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="pw-new">
                New Password (min 8 characters)
              </label>
              <input
                id="pw-new"
                type="password"
                className="zawa-input"
                autoComplete="new-password"
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="pw-confirm">
                Confirm New Password
              </label>
              <input
                id="pw-confirm"
                type="password"
                className="zawa-input"
                autoComplete="new-password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
              />
            </div>
          </div>
        </div>
        <div className="zawa-form-footer">
          <button type="submit" disabled={pwSaving} className="zawa-admin-primary-btn">
            <Lock size={15} />
            <span>{pwSaving ? 'Updating...' : 'Change Password'}</span>
          </button>
        </div>
      </form>
    </div>
  )
}
