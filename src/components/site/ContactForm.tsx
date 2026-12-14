'use client'

import React, { useState } from 'react'
import { useForm } from 'react-hook-form'
import { toast } from 'sonner'
import { inquirySchema } from '@/lib/validators'
import { ZawaButton } from '@/components/ui/button'
import { ZawaCheckbox, ZawaInput, ZawaTextarea } from '@/components/ui/primitives'

interface FormValues {
  type: 'inquiry' | 'meeting'
  name: string
  phone: string
  email: string
  preferredTime: string
  message: string
  website: string
}

export function ContactForm({
  locale = 'en',
  propertyId,
}: {
  locale?: string
  propertyId?: string | number
}) {
  const isFr = locale === 'fr'
  const [consent, setConsent] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({})

  const {
    register,
    watch,
    handleSubmit,
    reset,
    formState: { isSubmitting },
  } = useForm<FormValues>({
    defaultValues: {
      type: 'inquiry',
      name: '',
      phone: '',
      email: '',
      preferredTime: '',
      message: '',
      website: '',
    },
  })

  const inquiryType = watch('type')

  const onSubmit = async (values: FormValues) => {
    setFieldErrors({})

    const parsed = inquirySchema.safeParse({
      ...values,
      propertyId: propertyId || undefined,
      locale: isFr ? 'fr' : 'en',
      consent,
    })

    if (!parsed.success) {
      const nextErrors: Record<string, string> = {}
      for (const issue of parsed.error.issues) {
        const key = String(issue.path[0] || 'form')
        if (!nextErrors[key]) {
          nextErrors[key] = translateError(issue.message, isFr)
        }
      }
      setFieldErrors(nextErrors)
      return
    }

    try {
      const res = await fetch('/api/v1/inquiries', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(parsed.data),
      })

      const json = await res.json().catch(() => ({}))
      if (res.ok) {
        setSubmitted(true)
        setConsent(false)
        reset()
        toast.success(
          isFr
            ? 'Votre message a bien été envoyé.'
            : 'Your message has been sent.'
        )
      } else {
        setFieldErrors({ form: json.error || (isFr ? "Impossible d'envoyer le message." : 'Could not send message.') })
      }
    } catch {
      setFieldErrors({ form: isFr ? "Erreur réseau lors de l'envoi." : 'Network error while sending.' })
    }
  }

  if (submitted) {
    return (
      <div className="bg-[#2E7D5B]/12 border border-[#2E7D5B]/30 rounded-[14px] p-6 space-y-3">
        <h3 className="font-display font-semibold text-lg text-ink">
          {isFr ? 'Nous avons bien reçu votre message' : 'We received your message'}
        </h3>
        <p className="text-sm text-ink/90 leading-relaxed">
          {isFr
            ? "Merci d'avoir contacté ZAWADI HOMES. Nous vous répondrons dès que possible, généralement sous un jour ouvrable."
            : "Thank you for contacting ZAWADI HOMES. We'll reply as soon as possible, usually within one working day."}
        </p>
        <ZawaButton variant="outline" size="sm" onClick={() => setSubmitted(false)}>
          {isFr ? 'Envoyer un autre message' : 'Send another message'}
        </ZawaButton>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} noValidate className="space-y-4">
      {/* Honeypot */}
      <input
        type="text"
        tabIndex={-1}
        autoComplete="off"
        className="hidden"
        aria-hidden="true"
        {...register('website')}
      />

      <div>
        <label
          htmlFor="contact-type"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
        >
          {isFr ? 'Objet de la demande' : 'Request type'}
        </label>
        <select
          id="contact-type"
          {...register('type')}
          className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3.5 text-[15px] text-ink"
        >
          <option value="inquiry">{isFr ? 'Demande générale' : 'General enquiry'}</option>
          <option value="meeting">{isFr ? 'Demande de rendez-vous' : 'Meeting request'}</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="contact-name"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
        >
          {isFr ? 'Nom complet' : 'Full name'}
        </label>
        <ZawaInput
          id="contact-name"
          type="text"
          aria-describedby={fieldErrors.name ? 'contact-name-err' : undefined}
          {...register('name')}
        />
        {fieldErrors.name && (
          <p id="contact-name-err" className="text-xs text-danger mt-1">
            {fieldErrors.name}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label
            htmlFor="contact-phone"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Téléphone' : 'Phone'}
          </label>
          <ZawaInput
            id="contact-phone"
            type="tel"
            placeholder="+250 7XX XXX XXX"
            aria-describedby={fieldErrors.phone ? 'contact-phone-err' : undefined}
            {...register('phone')}
          />
          {fieldErrors.phone && (
            <p id="contact-phone-err" className="text-xs text-danger mt-1">
              {fieldErrors.phone}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="contact-email"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'E-mail' : 'Email'}
          </label>
          <ZawaInput
            id="contact-email"
            type="email"
            placeholder="name@example.com"
            aria-describedby={fieldErrors.email ? 'contact-email-err' : undefined}
            {...register('email')}
          />
          {fieldErrors.email && (
            <p id="contact-email-err" className="text-xs text-danger mt-1">
              {fieldErrors.email}
            </p>
          )}
        </div>
      </div>

      {inquiryType === 'meeting' && (
        <div>
          <label
            htmlFor="contact-time"
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Créneau souhaité' : 'Preferred time'}
          </label>
          <ZawaInput
            id="contact-time"
            type="text"
            placeholder={
              isFr ? 'Par exemple : mardi matin vers 10h00' : 'For example: Tuesday morning at 10:00'
            }
            {...register('preferredTime')}
          />
        </div>
      )}

      <div>
        <label
          htmlFor="contact-message"
          className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
        >
          Message
        </label>
        <ZawaTextarea
          id="contact-message"
          rows={4}
          aria-describedby={fieldErrors.message ? 'contact-message-err' : undefined}
          {...register('message')}
        />
        {fieldErrors.message && (
          <p id="contact-message-err" className="text-xs text-danger mt-1">
            {fieldErrors.message}
          </p>
        )}
      </div>

      <div className="space-y-1">
        <div className="flex items-start gap-2.5">
          <ZawaCheckbox
            id="contact-consent"
            checked={consent}
            onCheckedChange={setConsent}
            ariaDescribedBy={fieldErrors.consent ? 'contact-consent-err' : undefined}
          />
          <label htmlFor="contact-consent" className="text-xs text-muted leading-relaxed cursor-pointer">
            {isFr
              ? "J'accepte que ZAWADI HOMES conserve mes coordonnées pour répondre à cette demande."
              : 'I agree that ZAWADI HOMES may use these details to reply to my enquiry.'}
          </label>
        </div>
        {fieldErrors.consent && (
          <p id="contact-consent-err" className="text-xs text-danger">
            {fieldErrors.consent}
          </p>
        )}
      </div>

      {fieldErrors.form && <p className="text-sm text-danger">{fieldErrors.form}</p>}

      <ZawaButton type="submit" disabled={isSubmitting} className="w-full">
        {isSubmitting
          ? isFr
            ? 'Envoi en cours...'
            : 'Sending...'
          : isFr
            ? 'Envoyer le message'
            : 'Send message'}
      </ZawaButton>
    </form>
  )
}

function translateError(msg: string, isFr: boolean): string {
  if (!isFr) return msg
  if (msg.includes('name')) return 'Entrez votre nom complet.'
  if (msg.includes('email')) return 'Entrez une adresse e-mail valide.'
  if (msg.includes('phone')) return 'Entrez un numéro de téléphone ou une adresse e-mail.'
  if (msg.includes('at least 10')) return 'Votre message doit contenir au moins 10 caractères.'
  if (msg.includes('consent')) return 'Veuillez accepter le consentement avant envoi.'
  return msg
}
