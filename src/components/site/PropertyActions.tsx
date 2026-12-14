'use client'

import React, { useEffect, useState } from 'react'
import { Bookmark, Check, Mail, MessageCircle, Phone, Share2, CalendarCheck, Eye } from 'lucide-react'
import { toast } from 'sonner'
import { ZawaButton } from '@/components/ui/button'
import {
  buildWhatsAppUrl,
  DEFAULT_BOOKING_TEMPLATE_EN,
  DEFAULT_BOOKING_TEMPLATE_FR,
  DEFAULT_VISIT_TEMPLATE_EN,
  DEFAULT_VISIT_TEMPLATE_FR,
} from '@/lib/whatsapp'

const SAVED_STORAGE_KEY = 'zawadi_saved_properties'

export function PropertyActions({
  propertyId,
  reference,
  title,
  locationText,
  whatsappNumber = '250788211515',
  callNumber = '+250 788 211 515',
  emailAddress = 'info@zawa.rw',
  visitTemplate,
  bookingTemplate,
  locale = 'en',
  disabled = false,
}: {
  propertyId: string | number
  reference: string
  title: string
  locationText: string
  whatsappNumber?: string
  callNumber?: string
  emailAddress?: string
  visitTemplate?: string
  bookingTemplate?: string
  locale?: string
  disabled?: boolean
}) {
  const isFr = locale === 'fr'
  const [saved, setSaved] = useState(false)
  const [loadingAction, setLoadingAction] = useState<'visit' | 'booking' | null>(null)

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY)
      if (raw) {
        const ids: string[] = JSON.parse(raw)
        setSaved(ids.includes(String(propertyId)))
      }
    } catch {}
  }, [propertyId])

  const getFallbackUrl = (type: 'visit' | 'booking') => {
    const tpl =
      type === 'visit'
        ? visitTemplate || (isFr ? DEFAULT_VISIT_TEMPLATE_FR : DEFAULT_VISIT_TEMPLATE_EN)
        : bookingTemplate || (isFr ? DEFAULT_BOOKING_TEMPLATE_FR : DEFAULT_BOOKING_TEMPLATE_EN)
    return buildWhatsAppUrl(whatsappNumber, tpl, {
      reference,
      title,
      location: locationText,
    })
  }

  const handleIntentTap = async (type: 'visit' | 'booking') => {
    if (disabled) return
    setLoadingAction(type)
    let targetUrl = getFallbackUrl(type)

    try {
      const controller = new AbortController()
      const timer = setTimeout(() => controller.abort(), 2500)
      const res = await fetch('/api/v1/intents', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        signal: controller.signal,
        body: JSON.stringify({
          type,
          propertyId,
          locale: isFr ? 'fr' : 'en',
        }),
      })
      clearTimeout(timer)
      if (res.ok) {
        const data = await res.json()
        if (data?.whatsappUrl) {
          targetUrl = data.whatsappUrl
        }
      }
    } catch {
      // Fall back cleanly to client WhatsApp link so the visitor is never blocked
    } finally {
      setLoadingAction(null)
    }

    const opened = window.open(targetUrl, '_blank', 'noopener,noreferrer')
    if (!opened) {
      window.location.href = targetUrl
    }
  }

  const toggleSave = () => {
    try {
      const raw = localStorage.getItem(SAVED_STORAGE_KEY)
      const ids: string[] = raw ? JSON.parse(raw) : []
      const idStr = String(propertyId)
      let next: string[]
      if (ids.includes(idStr)) {
        next = ids.filter((id) => id !== idStr)
        setSaved(false)
        toast.success(isFr ? 'Bien retiré de vos favoris' : 'Removed from saved properties')
      } else {
        next = [...ids, idStr]
        setSaved(true)
        toast.success(isFr ? 'Bien enregistré sur cet appareil' : 'Saved on this device')
      }
      localStorage.setItem(SAVED_STORAGE_KEY, JSON.stringify(next))
    } catch {
      toast.error(isFr ? "Impossible d'enregistrer sur cet appareil" : 'Could not save on this device')
    }
  }

  const handleShare = async () => {
    const shareUrl = window.location.href
    const shareTitle = `${reference} · ${title}`
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({ title: shareTitle, url: shareUrl })
        return
      } catch {}
    }

    try {
      await navigator.clipboard.writeText(shareUrl)
      toast.success(isFr ? 'Lien copié dans le presse-papiers' : 'Link copied to clipboard')
    } catch {
      const waShare = `https://wa.me/?text=${encodeURIComponent(`${shareTitle} ${shareUrl}`)}`
      window.open(waShare, '_blank', 'noopener,noreferrer')
    }
  }

  const emailSubject = encodeURIComponent(`${reference} · ${title}`)
  const emailHref = `mailto:${emailAddress}?subject=${emailSubject}`
  const telHref = `tel:${callNumber.replace(/\s+/g, '')}`

  return (
    <>
      {/* Desktop / inline action buttons */}
      <div className="space-y-3">
        {!disabled && (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <ZawaButton
              onClick={() => handleIntentTap('visit')}
              disabled={loadingAction !== null}
              className="w-full"
            >
              <Eye className="w-4 h-4" />
              <span>{isFr ? 'Visiter' : 'Visit'}</span>
            </ZawaButton>
            <ZawaButton
              variant="secondary"
              onClick={() => handleIntentTap('booking')}
              disabled={loadingAction !== null}
              className="w-full"
            >
              <CalendarCheck className="w-4 h-4" />
              <span>{isFr ? 'Réserver' : 'Book'}</span>
            </ZawaButton>
          </div>
        )}

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
          <a
            href={telHref}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-border bg-surface text-ink text-sm font-medium hover:bg-canvas transition-colors"
          >
            <Phone className="w-4 h-4 text-primary" />
            <span>{isFr ? 'Appeler' : 'Call'}</span>
          </a>
          <a
            href={emailHref}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-border bg-surface text-ink text-sm font-medium hover:bg-canvas transition-colors"
          >
            <Mail className="w-4 h-4 text-primary" />
            <span>{isFr ? 'E-mail' : 'Email'}</span>
          </a>
          <button
            type="button"
            onClick={toggleSave}
            aria-pressed={saved}
            className={`min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-[10px] border text-sm font-medium transition-colors cursor-pointer ${
              saved
                ? 'border-primary bg-primary/10 text-primary'
                : 'border-border bg-surface text-ink hover:bg-canvas'
            }`}
          >
            {saved ? <Check className="w-4 h-4" /> : <Bookmark className="w-4 h-4 text-primary" />}
            <span>{saved ? (isFr ? 'Enregistré' : 'Saved') : isFr ? 'Enregistrer' : 'Save'}</span>
          </button>
          <button
            type="button"
            onClick={handleShare}
            className="min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-[10px] border border-border bg-surface text-ink text-sm font-medium hover:bg-canvas transition-colors cursor-pointer"
          >
            <Share2 className="w-4 h-4 text-primary" />
            <span>{isFr ? 'Partager' : 'Share'}</span>
          </button>
        </div>
      </div>

      {/* Sticky mobile bottom action bar (safe-area aware, Section 9.3 & 10.6) */}
      {!disabled && (
        <div className="md:hidden fixed inset-x-0 bottom-0 z-40 bg-surface/95 backdrop-blur-sm border-t border-border px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] shadow-md">
          <div className="flex items-center gap-2 max-w-[600px] mx-auto">
            <ZawaButton
              onClick={() => handleIntentTap('visit')}
              disabled={loadingAction !== null}
              className="flex-1"
            >
              {isFr ? 'Visiter' : 'Visit'}
            </ZawaButton>
            <ZawaButton
              variant="secondary"
              onClick={() => handleIntentTap('booking')}
              disabled={loadingAction !== null}
              className="flex-1"
            >
              {isFr ? 'Réserver' : 'Book'}
            </ZawaButton>
            <a
              href={`https://wa.me/${whatsappNumber.replace(/\D+/g, '')}`}
              target="_blank"
              rel="noopener noreferrer"
              aria-label="WhatsApp"
              className="h-11 w-11 shrink-0 rounded-[10px] border border-border bg-surface text-primary flex items-center justify-center"
            >
              <MessageCircle className="w-5 h-5" />
            </a>
            <a
              href={telHref}
              aria-label={isFr ? 'Appeler' : 'Call'}
              className="h-11 w-11 shrink-0 rounded-[10px] border border-border bg-surface text-primary flex items-center justify-center"
            >
              <Phone className="w-5 h-5" />
            </a>
          </div>
        </div>
      )}
    </>
  )
}
