'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronDown, ChevronRight, Plus, Trash2, Upload, X } from 'lucide-react'

interface PhotoItem {
  id: string
  alt: string
  thumbUrl: string
}

interface UpdateRow {
  date: string
  title: string
  body: string
  photos: PhotoItem[]
}

export interface DevelopmentFormInitialData {
  id: string
  name: string
  nameFr: string
  description: string
  descriptionFr: string
  district: string
  sector: string
  progressStage: string
  progressPercent: string
  expectedCompletion: string
  published: boolean
  cover: PhotoItem | null
  updates: UpdateRow[]
}

export default function AdminDevelopmentFormClient({
  initialData,
  districts,
  sectors,
}: {
  initialData: DevelopmentFormInitialData | null
  districts: Array<{ id: string; name: string }>
  sectors: Array<{ id: string; name: string; parentId: string }>
}) {
  const router = useRouter()
  const isEdit = Boolean(initialData?.id)

  const [name, setName] = useState(initialData?.name || '')
  const [nameFr, setNameFr] = useState(initialData?.nameFr || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [descriptionFr, setDescriptionFr] = useState(initialData?.descriptionFr || '')
  const [district, setDistrict] = useState(initialData?.district || '')
  const [sector, setSector] = useState(initialData?.sector || '')
  const [progressStage, setProgressStage] = useState(initialData?.progressStage || 'foundation')
  const [progressPercent, setProgressPercent] = useState(initialData?.progressPercent || '0')
  const [expectedCompletion, setExpectedCompletion] = useState(initialData?.expectedCompletion || '')
  const [cover, setCover] = useState<PhotoItem | null>(initialData?.cover || null)
  const [updates, setUpdates] = useState<UpdateRow[]>(initialData?.updates || [])
  const [showFrench, setShowFrench] = useState(
    Boolean(initialData?.nameFr || initialData?.descriptionFr)
  )
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const availableSectors = useMemo(
    () => (district ? sectors.filter((s) => s.parentId === district) : []),
    [district, sectors]
  )

  const uploadDevPhoto = async (file: File): Promise<PhotoItem> => {
    const fd = new FormData()
    fd.append('files', file)
    fd.append('usage', 'development')
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    })
    const json = await res.json().catch(() => null)
    if (!res.ok || !json?.uploaded?.[0]) {
      throw new Error(json?.error || 'Upload failed.')
    }
    const item = json.uploaded[0]
    return {
      id: String(item.id),
      alt: item.alt || file.name,
      thumbUrl: item.thumbUrl || `/api/private-media/${item.id}`,
    }
  }

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setUploading(true)
    setError('')
    try {
      setCover(await uploadDevPhoto(file))
    } catch (err: any) {
      setError(err?.message || 'Could not upload cover photo.')
    } finally {
      setUploading(false)
    }
  }

  const handleUpdatePhotos = async (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    setError('')
    try {
      for (const file of files) {
        const ph = await uploadDevPhoto(file)
        setUpdates((prev) =>
          prev.map((row, i) => (i === idx ? { ...row, photos: [...row.photos, ph] } : row))
        )
      }
    } catch (err: any) {
      setError(err?.message || 'Could not upload progress photo.')
    } finally {
      setUploading(false)
    }
  }

  const save = async (published: boolean) => {
    setError('')
    if (!name.trim()) {
      setError('Enter a development name.')
      return
    }
    if (published && !cover) {
      setError('Upload a cover photo before publishing, or click Save as draft.')
      return
    }
    if (published && !district) {
      setError('Select a district before publishing, or click Save as draft.')
      return
    }
    setSaving(true)
    try {
      const url = isEdit ? `/api/admin/developments/${initialData!.id}` : '/api/admin/developments'
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: name.trim(),
          nameFr: nameFr.trim(),
          description,
          descriptionFr,
          district: district || null,
          sector: sector || null,
          coverId: cover?.id || null,
          progressStage,
          progressPercent: Number(progressPercent) || 0,
          expectedCompletion: expectedCompletion || null,
          published,
          updates: updates.map((u) => ({
            date: u.date || new Date().toISOString().slice(0, 10),
            title: u.title,
            body: u.body,
            photoIds: u.photos.map((p) => p.id),
          })),
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save development.')
        return
      }
      router.push(published ? '/zawa/admin/developments' : '/zawa/admin/drafts')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <h1 className="zawa-admin-title">{isEdit ? 'Edit development' : 'Add development'}</h1>
        <Link href="/zawa/admin/developments" className="zawa-btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to developments</span>
        </Link>
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <div className="zawa-card zawa-form-card">
        <section className="zawa-form-section">
          <h2 className="zawa-section-title">Project details</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-8">
              <label className="zawa-label" htmlFor="dev-name">
                Development name *
              </label>
              <input
                id="dev-name"
                className="zawa-input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. GASH Apartments"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="dev-stage">
                Current stage
              </label>
              <select
                id="dev-stage"
                className="zawa-select"
                value={progressStage}
                onChange={(e) => setProgressStage(e.target.value)}
              >
                <option value="planning">Planning</option>
                <option value="foundation">Foundation</option>
                <option value="structure">Structure</option>
                <option value="roofing">Roofing</option>
                <option value="finishing">Finishing</option>
                <option value="completed">Completed</option>
              </select>
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="dev-district">
                District
              </label>
              <select
                id="dev-district"
                className="zawa-select"
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value)
                  setSector('')
                }}
              >
                <option value="">Select district</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="dev-sector">
                Sector
              </label>
              <select
                id="dev-sector"
                className="zawa-select"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                disabled={!district || availableSectors.length === 0}
              >
                <option value="">Optional</option>
                {availableSectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="zawa-col-2">
              <label className="zawa-label" htmlFor="dev-pct">
                Completion %
              </label>
              <input
                id="dev-pct"
                type="number"
                min={0}
                max={100}
                className="zawa-input"
                value={progressPercent}
                onChange={(e) => setProgressPercent(e.target.value)}
              />
            </div>
            <div className="zawa-col-2">
              <label className="zawa-label" htmlFor="dev-date">
                Expected finish
              </label>
              <input
                id="dev-date"
                type="date"
                className="zawa-input"
                value={expectedCompletion}
                onChange={(e) => setExpectedCompletion(e.target.value)}
              />
            </div>
            <div className="zawa-col-12">
              <label className="zawa-label" htmlFor="dev-desc">
                Project overview
              </label>
              <textarea
                id="dev-desc"
                className="zawa-textarea"
                rows={4}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
              />
            </div>
          </div>

          <button
            type="button"
            className="zawa-disclosure-btn"
            onClick={() => setShowFrench((prev) => !prev)}
          >
            {showFrench ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            <span>French translation (optional)</span>
          </button>

          {showFrench && (
            <div className="zawa-french-box">
              <div className="zawa-field">
                <label className="zawa-label">Name (French)</label>
                <input
                  className="zawa-input"
                  value={nameFr}
                  onChange={(e) => setNameFr(e.target.value)}
                />
              </div>
              <div className="zawa-field">
                <label className="zawa-label">Overview (French)</label>
                <textarea
                  className="zawa-textarea"
                  rows={3}
                  value={descriptionFr}
                  onChange={(e) => setDescriptionFr(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="zawa-field">
            <label className="zawa-label">Cover photo (watermarked automatically)</label>
            <label className="zawa-upload-box">
              <Upload size={18} aria-hidden="true" />
              <span>{uploading ? 'Uploading...' : 'Choose cover photo'}</span>
              <input
                type="file"
                accept="image/*"
                disabled={uploading}
                onChange={handleCoverUpload}
                hidden
              />
            </label>
            {cover && (
              <div className="zawa-main-preview" style={{ maxWidth: 360 }}>
                <img src={cover.thumbUrl} alt={cover.alt} />
                <button
                  type="button"
                  className="zawa-photo-remove"
                  onClick={() => setCover(null)}
                  aria-label="Remove cover photo"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </div>
        </section>

        <section className="zawa-form-section zawa-form-section--last">
          <div className="zawa-section-head">
            <h2 className="zawa-section-title">Progress updates</h2>
            <button
              type="button"
              className="zawa-btn-secondary zawa-btn-sm"
              onClick={() =>
                setUpdates((prev) => [
                  {
                    date: new Date().toISOString().slice(0, 10),
                    title: '',
                    body: '',
                    photos: [],
                  },
                  ...prev,
                ])
              }
            >
              <Plus size={14} aria-hidden="true" />
              <span>Add update</span>
            </button>
          </div>

          {updates.length === 0 ? (
            <p className="zawa-muted">No construction milestones added yet.</p>
          ) : (
            <div style={{ display: 'grid', gap: 16 }}>
              {updates.map((row, idx) => (
                <div key={idx} className="zawa-french-box" style={{ marginBottom: 0 }}>
                  <div className="zawa-grid zawa-grid--12">
                    <div className="zawa-col-3">
                      <label className="zawa-label">Date</label>
                      <input
                        type="date"
                        className="zawa-input"
                        value={row.date}
                        onChange={(e) =>
                          setUpdates((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, date: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>
                    <div className="zawa-col-8">
                      <label className="zawa-label">Headline</label>
                      <input
                        className="zawa-input"
                        value={row.title}
                        onChange={(e) =>
                          setUpdates((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, title: e.target.value } : item
                            )
                          )
                        }
                        placeholder="e.g. Structure slab complete"
                      />
                    </div>
                    <div className="zawa-col-1 zawa-align-end">
                      <button
                        type="button"
                        className="zawa-icon-btn zawa-icon-btn--danger"
                        onClick={() => setUpdates((prev) => prev.filter((_, i) => i !== idx))}
                        title="Remove update"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                    <div className="zawa-col-12">
                      <label className="zawa-label">Notes</label>
                      <textarea
                        className="zawa-textarea"
                        rows={2}
                        value={row.body}
                        onChange={(e) =>
                          setUpdates((prev) =>
                            prev.map((item, i) =>
                              i === idx ? { ...item, body: e.target.value } : item
                            )
                          )
                        }
                      />
                    </div>
                    <div className="zawa-col-12">
                      <label className="zawa-upload-box">
                        <Upload size={16} aria-hidden="true" />
                        <span>Add milestone photos</span>
                        <input
                          type="file"
                          accept="image/*"
                          multiple
                          disabled={uploading}
                          onChange={(e) => handleUpdatePhotos(idx, e)}
                          hidden
                        />
                      </label>
                      {row.photos.length > 0 && (
                        <div className="zawa-gallery-grid">
                          {row.photos.map((ph) => (
                            <div key={ph.id} className="zawa-gallery-item">
                              <img src={ph.thumbUrl} alt={ph.alt} />
                              <button
                                type="button"
                                className="zawa-photo-remove"
                                onClick={() =>
                                  setUpdates((prev) =>
                                    prev.map((item, i) =>
                                      i === idx
                                        ? {
                                            ...item,
                                            photos: item.photos.filter((p) => p.id !== ph.id),
                                          }
                                        : item
                                    )
                                  )
                                }
                              >
                                <X size={13} />
                              </button>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <div className="zawa-form-footer">
          <Link href="/zawa/admin/developments" className="zawa-btn-secondary">
            Cancel
          </Link>
          <button
            type="button"
            className="zawa-btn-outline"
            disabled={saving || uploading}
            onClick={() => save(false)}
          >
            Save as draft
          </button>
          <button
            type="button"
            className="zawa-admin-primary-btn"
            disabled={saving || uploading}
            onClick={() => save(true)}
          >
            {saving ? 'Saving...' : isEdit ? 'Update development' : 'Publish development'}
          </button>
        </div>
      </div>
    </div>
  )
}
