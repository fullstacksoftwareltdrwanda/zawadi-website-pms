'use client'

import React, { useMemo, useState } from 'react'

export interface SimplePageBlock {
  index: number
  blockType: string
  heading: string
  text: string
  primaryButtonText: string
  secondaryButtonText: string
  buttonLabel: string
  proseText: string
}

export interface SimplePageDoc {
  id: string
  slug: string
  en: { title: string; blocks: SimplePageBlock[] }
  fr: { title: string; blocks: SimplePageBlock[] }
}

const BLOCK_LABELS: Record<string, string> = {
  hero: 'Top banner',
  prose: 'Text content',
  ctaBanner: 'Call to action banner',
  featuredProperties: 'Featured properties section',
  developmentsStrip: 'Developments section',
  categoryTiles: 'Categories section',
  servicesGrid: 'Services section',
  testimonials: 'Testimonials section',
  team: 'Team section',
  newsletter: 'Newsletter section',
  contactDetails: 'Contact details section',
}

export default function AdminPagesClient({
  initialPages,
  initialSlug,
}: {
  initialPages: SimplePageDoc[]
  initialSlug: string
}) {
  const [pages, setPages] = useState<SimplePageDoc[]>(initialPages)
  const [selectedSlug, setSelectedSlug] = useState(
    initialPages.some((p) => p.slug === initialSlug) ? initialSlug : initialPages[0]?.slug || ''
  )
  const [lang, setLang] = useState<'en' | 'fr'>('en')
  const [saving, setSaving] = useState(false)
  const [toast, setToast] = useState('')
  const [error, setError] = useState('')

  const activePage = useMemo(
    () => pages.find((p) => p.slug === selectedSlug) || pages[0],
    [pages, selectedSlug]
  )

  const currentData = activePage ? activePage[lang] : null

  const updateTitle = (val: string) => {
    if (!activePage) return
    setPages((prev) =>
      prev.map((p) => (p.id === activePage.id ? { ...p, [lang]: { ...p[lang], title: val } } : p))
    )
  }

  const updateBlock = (index: number, patch: Partial<SimplePageBlock>) => {
    if (!activePage) return
    setPages((prev) =>
      prev.map((p) =>
        p.id === activePage.id
          ? {
              ...p,
              [lang]: {
                ...p[lang],
                blocks: p[lang].blocks.map((b) => (b.index === index ? { ...b, ...patch } : b)),
              },
            }
          : p
      )
    )
  }

  const save = async () => {
    if (!activePage || !currentData) return
    setSaving(true)
    setError('')
    setToast('')
    try {
      const res = await fetch(`/api/admin/pages/${activePage.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          locale: lang,
          title: currentData.title,
          blocks: currentData.blocks,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save page.')
        return
      }
      setToast(`Saved ${activePage.slug} (${lang.toUpperCase()}).`)
      window.setTimeout(() => setToast(''), 3000)
    } finally {
      setSaving(false)
    }
  }

  if (!activePage || !currentData) {
    return (
      <div className="zawa-admin-wrap">
        <h1 className="zawa-admin-title">Website pages</h1>
        <p className="zawa-muted">No pages found.</p>
      </div>
    )
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">Website pages</h1>
          <p className="zawa-admin-subtitle">Edit headlines and copy without touching layout blocks</p>
        </div>
        <div className="zawa-admin-head__right">
          {toast && (
            <div role="status" className="zawa-admin-toast">
              {toast}
            </div>
          )}
          <div className="zawa-actions">
            <button
              type="button"
              className={lang === 'en' ? 'zawa-admin-primary-btn' : 'zawa-btn-secondary'}
              onClick={() => setLang('en')}
            >
              English
            </button>
            <button
              type="button"
              className={lang === 'fr' ? 'zawa-admin-primary-btn' : 'zawa-btn-secondary'}
              onClick={() => setLang('fr')}
            >
              French
            </button>
          </div>
        </div>
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <div className="zawa-tabs">
        {pages.map((p) => (
          <button
            key={p.id}
            type="button"
            className={`zawa-tab ${p.slug === activePage.slug ? 'is-active' : ''}`}
            onClick={() => setSelectedSlug(p.slug)}
          >
            {p.en.title || p.slug}
          </button>
        ))}
      </div>

      <div className="zawa-card zawa-form-card">
        <section className="zawa-form-section">
          <div className="zawa-field">
            <label className="zawa-label" htmlFor="pg-title">
              Page title ({lang.toUpperCase()})
            </label>
            <input
              id="pg-title"
              className="zawa-input"
              value={currentData.title}
              onChange={(e) => updateTitle(e.target.value)}
            />
          </div>
        </section>

        {currentData.blocks.map((block, idx) => (
          <section
            key={block.index}
            className={`zawa-form-section ${idx === currentData.blocks.length - 1 ? 'zawa-form-section--last' : ''}`}
          >
            <h2 className="zawa-section-title">
              {BLOCK_LABELS[block.blockType] || block.blockType}
            </h2>
            <div className="zawa-grid zawa-grid--12">
              {block.blockType !== 'prose' && (
                <div className="zawa-col-12">
                  <label className="zawa-label">Heading</label>
                  <input
                    className="zawa-input"
                    value={block.heading}
                    onChange={(e) => updateBlock(block.index, { heading: e.target.value })}
                  />
                </div>
              )}

              {(block.blockType === 'hero' || block.blockType === 'ctaBanner') && (
                <div className="zawa-col-12">
                  <label className="zawa-label">Supporting text</label>
                  <textarea
                    className="zawa-textarea"
                    rows={3}
                    value={block.text}
                    onChange={(e) => updateBlock(block.index, { text: e.target.value })}
                  />
                </div>
              )}

              {block.blockType === 'hero' && (
                <>
                  <div className="zawa-col-6">
                    <label className="zawa-label">Primary button text</label>
                    <input
                      className="zawa-input"
                      value={block.primaryButtonText}
                      onChange={(e) =>
                        updateBlock(block.index, { primaryButtonText: e.target.value })
                      }
                    />
                  </div>
                  <div className="zawa-col-6">
                    <label className="zawa-label">Secondary button text</label>
                    <input
                      className="zawa-input"
                      value={block.secondaryButtonText}
                      onChange={(e) =>
                        updateBlock(block.index, { secondaryButtonText: e.target.value })
                      }
                    />
                  </div>
                </>
              )}

              {block.blockType === 'ctaBanner' && (
                <div className="zawa-col-6">
                  <label className="zawa-label">Button label</label>
                  <input
                    className="zawa-input"
                    value={block.buttonLabel}
                    onChange={(e) => updateBlock(block.index, { buttonLabel: e.target.value })}
                  />
                </div>
              )}

              {block.blockType === 'prose' && (
                <div className="zawa-col-12">
                  <label className="zawa-label">
                    Paragraphs (separate paragraphs with a blank line)
                  </label>
                  <textarea
                    className="zawa-textarea"
                    rows={8}
                    value={block.proseText}
                    onChange={(e) => updateBlock(block.index, { proseText: e.target.value })}
                  />
                </div>
              )}
            </div>
          </section>
        ))}

        <div className="zawa-form-footer">
          <button
            type="button"
            className="zawa-admin-primary-btn"
            disabled={saving}
            onClick={save}
          >
            {saving ? 'Saving...' : `Save ${lang.toUpperCase()} changes`}
          </button>
        </div>
      </div>
    </div>
  )
}
