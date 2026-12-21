'use client'

import React, { useState } from 'react'
import { Eye, EyeOff, Pencil, Trash2 } from 'lucide-react'

export interface AdminFaqRow {
  id: string
  question: string
  answer: string
  questionFr: string
  answerFr: string
  category: string
  sort: number
  published: boolean
}

const CAT_LABELS: Record<string, string> = {
  general: 'General',
  buying: 'Buying',
  selling: 'Selling',
  renting: 'Renting',
  developments: 'Developments',
}

export default function AdminFaqsClient({ initialItems }: { initialItems: AdminFaqRow[] }) {
  const [items, setItems] = useState<AdminFaqRow[]>(initialItems)
  const [editingId, setEditingId] = useState<string | null>(null)
  const [question, setQuestion] = useState('')
  const [answer, setAnswer] = useState('')
  const [questionFr, setQuestionFr] = useState('')
  const [answerFr, setAnswerFr] = useState('')
  const [category, setCategory] = useState('general')
  const [sort, setSort] = useState('0')
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [toast, setToast] = useState('')

  const notify = (msg: string) => {
    setToast(msg)
    window.setTimeout(() => setToast(''), 3000)
  }

  const resetForm = () => {
    setEditingId(null)
    setQuestion('')
    setAnswer('')
    setQuestionFr('')
    setAnswerFr('')
    setCategory('general')
    setSort('0')
    setError('')
  }

  const startEdit = (row: AdminFaqRow) => {
    setEditingId(row.id)
    setQuestion(row.question)
    setAnswer(row.answer)
    setQuestionFr(row.questionFr)
    setAnswerFr(row.answerFr)
    setCategory(row.category)
    setSort(String(row.sort))
    setError('')
  }

  const submit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!question.trim() || !answer.trim()) {
      setError('Both question and answer are required.')
      return
    }
    setSaving(true)
    setError('')
    try {
      const url = editingId ? `/api/admin/faqs/${editingId}` : '/api/admin/faqs'
      const res = await fetch(url, {
        method: editingId ? 'PATCH' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          question: question.trim(),
          answer: answer.trim(),
          questionFr: questionFr.trim(),
          answerFr: answerFr.trim(),
          category,
          sort: Number(sort) || 0,
          published: true,
        }),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save FAQ.')
        return
      }
      const saved: AdminFaqRow = {
        id: String(json.item.id),
        question: question.trim(),
        answer: answer.trim(),
        questionFr: questionFr.trim(),
        answerFr: answerFr.trim(),
        category,
        sort: Number(sort) || 0,
        published: json.item.published !== false,
      }
      if (editingId) {
        setItems((prev) => prev.map((row) => (row.id === editingId ? saved : row)))
        notify('FAQ updated.')
      } else {
        setItems((prev) => [saved, ...prev])
        notify('FAQ added.')
      }
      resetForm()
    } finally {
      setSaving(false)
    }
  }

  const toggleActive = async (row: AdminFaqRow) => {
    const res = await fetch(`/api/admin/faqs/${row.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify({ published: !row.published }),
    })
    if (res.ok) {
      setItems((prev) =>
        prev.map((item) => (item.id === row.id ? { ...item, published: !item.published } : item))
      )
      notify(!row.published ? 'FAQ visible on website.' : 'FAQ hidden.')
    }
  }

  const remove = async (row: AdminFaqRow) => {
    if (!window.confirm('Delete this FAQ?')) return
    const res = await fetch(`/api/admin/faqs/${row.id}`, {
      method: 'DELETE',
      credentials: 'include',
    })
    if (res.ok) {
      setItems((prev) => prev.filter((item) => item.id !== row.id))
      if (editingId === row.id) resetForm()
      notify('FAQ deleted.')
    }
  }

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">FAQs</h1>
          <p className="zawa-admin-subtitle">{items.length} questions</p>
        </div>
        {toast && (
          <div role="status" className="zawa-admin-toast">
            {toast}
          </div>
        )}
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}

      <form onSubmit={submit} className="zawa-card zawa-form-card">
        <div className="zawa-form-section zawa-form-section--last">
          <h2 className="zawa-section-title">{editingId ? 'Edit FAQ' : 'Add FAQ'}</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-8">
              <label className="zawa-label" htmlFor="faq-q">
                Question *
              </label>
              <input
                id="faq-q"
                className="zawa-input"
                value={question}
                onChange={(e) => setQuestion(e.target.value)}
                placeholder="e.g. How do I schedule a property visit?"
              />
            </div>
            <div className="zawa-col-2">
              <label className="zawa-label" htmlFor="faq-cat">
                Category
              </label>
              <select
                id="faq-cat"
                className="zawa-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="general">General</option>
                <option value="buying">Buying</option>
                <option value="selling">Selling</option>
                <option value="renting">Renting</option>
                <option value="developments">Developments</option>
              </select>
            </div>
            <div className="zawa-col-2">
              <label className="zawa-label" htmlFor="faq-sort">
                Order
              </label>
              <input
                id="faq-sort"
                type="number"
                className="zawa-input"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
              />
            </div>
            <div className="zawa-col-12">
              <label className="zawa-label" htmlFor="faq-a">
                Answer *
              </label>
              <textarea
                id="faq-a"
                className="zawa-textarea"
                rows={3}
                value={answer}
                onChange={(e) => setAnswer(e.target.value)}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="faq-q-fr">
                Question (French, optional)
              </label>
              <input
                id="faq-q-fr"
                className="zawa-input"
                value={questionFr}
                onChange={(e) => setQuestionFr(e.target.value)}
              />
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="faq-a-fr">
                Answer (French, optional)
              </label>
              <input
                id="faq-a-fr"
                className="zawa-input"
                value={answerFr}
                onChange={(e) => setAnswerFr(e.target.value)}
              />
            </div>
          </div>
          <div className="zawa-inline-actions">
            {editingId && (
              <button type="button" className="zawa-btn-secondary" onClick={resetForm}>
                Cancel
              </button>
            )}
            <button type="submit" className="zawa-admin-primary-btn" disabled={saving}>
              {saving ? 'Saving...' : editingId ? 'Update FAQ' : 'Save FAQ'}
            </button>
          </div>
        </div>
      </form>

      <div className="zawa-card zawa-mt">
        <div className="zawa-table-wrap">
          <table className="zawa-table">
            <thead>
              <tr>
                <th>Question</th>
                <th>Category</th>
                <th>Status</th>
                <th>Order</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {items.length === 0 ? (
                <tr>
                  <td colSpan={5} className="zawa-table__empty">
                    No FAQs added yet.
                  </td>
                </tr>
              ) : (
                items.map((row) => (
                  <tr key={row.id}>
                    <td>
                      <div className="zawa-row-title">{row.question}</div>
                      <div className="zawa-row-meta zawa-truncate">{row.answer}</div>
                    </td>
                    <td>{CAT_LABELS[row.category] || row.category}</td>
                    <td>
                      <span
                        className={`zawa-pill ${row.published ? 'zawa-pill--success' : 'zawa-pill--neutral'}`}
                      >
                        {row.published ? 'Active' : 'Hidden'}
                      </span>
                    </td>
                    <td className="tabular-nums">{row.sort}</td>
                    <td>
                      <div className="zawa-actions">
                        <button
                          type="button"
                          className="zawa-icon-btn"
                          onClick={() => startEdit(row)}
                          title="Edit FAQ"
                        >
                          <Pencil size={15} />
                        </button>
                        <button
                          type="button"
                          className="zawa-icon-btn"
                          onClick={() => toggleActive(row)}
                          title={row.published ? 'Hide FAQ' : 'Show FAQ'}
                        >
                          {row.published ? <EyeOff size={15} /> : <Eye size={15} />}
                        </button>
                        <button
                          type="button"
                          className="zawa-icon-btn zawa-icon-btn--danger"
                          onClick={() => remove(row)}
                          title="Delete FAQ"
                        >
                          <Trash2 size={15} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
