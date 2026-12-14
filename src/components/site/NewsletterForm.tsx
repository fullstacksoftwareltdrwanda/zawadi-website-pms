'use client'

import React, { useState } from 'react'
import { newsletterSchema } from '@/lib/validators'
import { ZawaButton } from '@/components/ui/button'
import { ZawaCheckbox, ZawaInput } from '@/components/ui/primitives'

export function NewsletterForm({
  locale,
  compact = false,
}: {
  locale: string
  compact?: boolean
}) {
  const isFr = locale === 'fr'
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [website, setWebsite] = useState('')
  const [consent, setConsent] = useState(false)
  const [status, setStatus] = useState<'idle' | 'submitting' | 'success' | 'error'>('idle')
  const [errorMsg, setErrorMsg] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setErrorMsg('')

    const parsed = newsletterSchema.safeParse({
      email,
      name,
      locale: isFr ? 'fr' : 'en',
      consent,
      website,
    })

    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message || ''
      if (isFr) {
        if (msg.includes('consent')) {
          setErrorMsg('Veuillez cocher la case de consentement avant de valider.')
        } else {
          setErrorMsg('Veuillez saisir une adresse e-mail valide.')
        }
      } else {
        setErrorMsg(msg || 'Enter a valid email address and accept consent.')
      }
      return
    }

    setStatus('submitting')

    try {
      const res = await fetch('/api/v1/newsletter', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })

      if (res.ok) {
        setStatus('success')
        setEmail('')
        setName('')
      } else {
        setStatus('error')
        setErrorMsg(
          isFr
            ? 'Une erreur est survenue. Veuillez réessayer.'
            : 'Something went wrong. Please try again.'
        )
      }
    } catch {
      setStatus('error')
      setErrorMsg(
        isFr
          ? 'Une erreur est survenue. Veuillez réessayer.'
          : 'Something went wrong. Please try again.'
      )
    }
  }

  if (status === 'success') {
    return (
      <div className="p-4 bg-[#2E7D5B]/12 rounded-[10px] border border-[#2E7D5B]/30 text-sm text-ink font-medium">
        {isFr
          ? 'Merci. Nous vous avons envoyé un lien de confirmation par e-mail.'
          : 'Thank you. We have sent a confirmation link to your email.'}
      </div>
    )
  }

  const consentId = compact ? 'nl-consent-footer' : 'nl-consent-main'
  const errId = compact ? 'nl-error-footer' : 'nl-error-main'

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-3 text-left">
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        value={website}
        onChange={(e) => setWebsite(e.target.value)}
        className="hidden"
        aria-hidden="true"
      />

      {!compact && (
        <ZawaInput
          type="text"
          placeholder={isFr ? 'Votre nom (facultatif)' : 'Your name (optional)'}
          value={name}
          onChange={(e) => setName(e.target.value)}
          aria-label={isFr ? 'Votre nom (facultatif)' : 'Your name (optional)'}
        />
      )}

      <div className="flex flex-col sm:flex-row gap-2">
        <ZawaInput
          type="email"
          required
          placeholder={isFr ? 'Votre adresse e-mail' : 'Your email address'}
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          aria-label={isFr ? 'Votre adresse e-mail' : 'Your email address'}
          aria-describedby={errorMsg ? errId : undefined}
        />
        <ZawaButton type="submit" disabled={status === 'submitting'} className="shrink-0">
          {status === 'submitting'
            ? isFr
              ? 'Envoi...'
              : 'Sending...'
            : isFr
              ? "S'abonner"
              : 'Subscribe'}
        </ZawaButton>
      </div>

      <div className="flex items-start gap-2.5">
        <ZawaCheckbox
          id={consentId}
          checked={consent}
          onCheckedChange={setConsent}
          ariaDescribedBy={errorMsg ? errId : undefined}
        />
        <label htmlFor={consentId} className="text-xs text-muted leading-relaxed cursor-pointer">
          {isFr
            ? "J'accepte de recevoir les nouvelles annonces et actualités de ZAWADI HOMES."
            : 'I consent to receiving new property listings and updates from ZAWADI HOMES.'}
        </label>
      </div>

      {errorMsg && (
        <p id={errId} className="text-xs text-danger">
          {errorMsg}
        </p>
      )}
    </form>
  )
}
