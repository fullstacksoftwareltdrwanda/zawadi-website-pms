'use client'

import React, { useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronDown, ChevronRight, Upload, X } from 'lucide-react'

interface PhotoItem {
  id: string
  alt: string
  thumbUrl: string
}

export interface BlogFormInitialData {
  id: string
  title: string
  titleFr: string
  category: string
  authorName: string
  excerpt: string
  excerptFr: string
  content: string
  contentFr: string
  cover: PhotoItem | null
  gallery: PhotoItem[]
  youtubeUrl: string
  instagramUrl: string
  published: boolean
}

export default function AdminBlogFormClient({
  initialData,
}: {
  initialData: BlogFormInitialData | null
}) {
  const router = useRouter()
  const isEdit = Boolean(initialData?.id)

  const [title, setTitle] = useState(initialData?.title || '')
  const [titleFr, setTitleFr] = useState(initialData?.titleFr || '')
  const [category, setCategory] = useState(initialData?.category || 'guides')
  const [authorName, setAuthorName] = useState(initialData?.authorName || 'ZAWADI HOMES')
  const [excerpt, setExcerpt] = useState(initialData?.excerpt || '')
  const [excerptFr, setExcerptFr] = useState(initialData?.excerptFr || '')
  const [content, setContent] = useState(initialData?.content || '')
  const [contentFr, setContentFr] = useState(initialData?.contentFr || '')
  const [cover, setCover] = useState<PhotoItem | null>(initialData?.cover || null)
  const [gallery, setGallery] = useState<PhotoItem[]>(initialData?.gallery || [])
  const [youtubeUrl, setYoutubeUrl] = useState(initialData?.youtubeUrl || '')
  const [instagramUrl, setInstagramUrl] = useState(initialData?.instagramUrl || '')
  const [showFrench, setShowFrench] = useState(
    Boolean(initialData?.titleFr || initialData?.excerptFr || initialData?.contentFr)
  )
  const [uploading, setUploading] = useState(false)
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')

  const uploadFile = async (file: File): Promise<PhotoItem> => {
    const fd = new FormData()
    fd.append('files', file)
    fd.append('usage', 'blog')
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
      setCover(await uploadFile(file))
    } catch (err: any) {
      setError(err?.message || 'Could not upload main image.')
    } finally {
      setUploading(false)
    }
  }

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return
    setUploading(true)
    setError('')
    try {
      for (const file of files) {
        const uploaded = await uploadFile(file)
        setGallery((prev) => [...prev, uploaded])
      }
    } catch (err: any) {
      setError(err?.message || 'Could not upload gallery image.')
    } finally {
      setUploading(false)
    }
  }

  const save = async (published: boolean) => {
    setError('')
    if (!title.trim()) {
      setError('Enter a post title.')
      return
    }
    setSaving(true)
    try {
      const url = isEdit ? `/api/admin/posts/${initialData!.id}` : '/api/admin/posts'
      const res = await fetch(url, {
        method: isEdit ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          title: title.trim(),
          titleFr: titleFr.trim(),
          category,
          authorName: authorName.trim() || 'ZAWADI HOMES',
          excerpt: excerpt.trim(),
          excerptFr: excerptFr.trim(),
          content,
          contentFr,
          coverId: cover?.id || null,
          galleryIds: gallery.map((g) => g.id),
          youtubeUrl: youtubeUrl.trim(),
          instagramUrl: instagramUrl.trim(),
          published,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save post.')
        return
      }
      router.push(published ? '/zawa/admin/blog' : '/zawa/admin/drafts')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <h1 className="zawa-admin-title">{isEdit ? 'Edit blog post' : 'Add blog post'}</h1>
        <Link href="/zawa/admin/blog" className="zawa-btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to blog</span>
        </Link>
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <div className="zawa-card zawa-form-card">
        <section className="zawa-form-section">
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-8">
              <label className="zawa-label" htmlFor="post-title">
                Title *
              </label>
              <input
                id="post-title"
                className="zawa-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Guide to renting in Kigali"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="post-cat">
                Category
              </label>
              <select
                id="post-cat"
                className="zawa-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="news">Market News</option>
                <option value="guides">Buying & Renting Guides</option>
                <option value="design">Interior & Design</option>
                <option value="rental">Rental Insights</option>
              </select>
            </div>
            <div className="zawa-col-12">
              <label className="zawa-label" htmlFor="post-excerpt">
                Short summary
              </label>
              <textarea
                id="post-excerpt"
                className="zawa-textarea"
                rows={2}
                value={excerpt}
                onChange={(e) => setExcerpt(e.target.value)}
              />
            </div>
            <div className="zawa-col-12">
              <label className="zawa-label" htmlFor="post-content">
                Article content
              </label>
              <textarea
                id="post-content"
                className="zawa-textarea"
                rows={10}
                value={content}
                onChange={(e) => setContent(e.target.value)}
                placeholder="Write paragraphs separated by a blank line..."
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="post-author">
                Author
              </label>
              <input
                id="post-author"
                className="zawa-input"
                value={authorName}
                onChange={(e) => setAuthorName(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="post-yt">
                YouTube URL (optional)
              </label>
              <input
                id="post-yt"
                className="zawa-input"
                value={youtubeUrl}
                onChange={(e) => setYoutubeUrl(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="post-ig">
                Instagram URL (optional)
              </label>
              <input
                id="post-ig"
                className="zawa-input"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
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
                <label className="zawa-label">Title (French)</label>
                <input
                  className="zawa-input"
                  value={titleFr}
                  onChange={(e) => setTitleFr(e.target.value)}
                />
              </div>
              <div className="zawa-field">
                <label className="zawa-label">Summary (French)</label>
                <textarea
                  className="zawa-textarea"
                  rows={2}
                  value={excerptFr}
                  onChange={(e) => setExcerptFr(e.target.value)}
                />
              </div>
              <div className="zawa-field">
                <label className="zawa-label">Content (French)</label>
                <textarea
                  className="zawa-textarea"
                  rows={6}
                  value={contentFr}
                  onChange={(e) => setContentFr(e.target.value)}
                />
              </div>
            </div>
          )}
        </section>

        <section className="zawa-form-section zawa-form-section--last">
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-6">
              <label className="zawa-label">Featured main image</label>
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
                <div className="zawa-main-preview">
                  <img src={cover.thumbUrl} alt={cover.alt} />
                  <button
                    type="button"
                    className="zawa-photo-remove"
                    onClick={() => setCover(null)}
                    aria-label="Remove cover image"
                  >
                    <X size={14} />
                  </button>
                </div>
              )}
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label">Additional images</label>
              <label className="zawa-upload-box">
                <Upload size={18} aria-hidden="true" />
                <span>Select multiple images</span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploading}
                  onChange={handleGalleryUpload}
                  hidden
                />
              </label>
              {gallery.length > 0 && (
                <div className="zawa-gallery-grid">
                  {gallery.map((photo) => (
                    <div key={photo.id} className="zawa-gallery-item">
                      <img src={photo.thumbUrl} alt={photo.alt} />
                      <button
                        type="button"
                        className="zawa-photo-remove"
                        onClick={() => setGallery((prev) => prev.filter((p) => p.id !== photo.id))}
                        aria-label="Remove photo"
                      >
                        <X size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        <div className="zawa-form-footer">
          <Link href="/zawa/admin/blog" className="zawa-btn-secondary">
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
            {saving ? 'Saving...' : isEdit ? 'Update post' : 'Publish post'}
          </button>
        </div>
      </div>
    </div>
  )
}
