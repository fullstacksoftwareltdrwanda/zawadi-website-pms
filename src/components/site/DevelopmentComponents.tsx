import React from 'react'
import { Link } from '@/i18n/routing'
import { MapPin, Calendar } from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { formatLocationText } from '@/lib/locations'

const STAGE_EN: Record<string, string> = {
  planning: 'Planning',
  foundation: 'Foundation',
  structure: 'Structure',
  roofing: 'Roofing',
  finishing: 'Finishing',
  completed: 'Completed',
}

const STAGE_FR: Record<string, string> = {
  planning: 'Planification',
  foundation: 'Fondations',
  structure: 'Structure',
  roofing: 'Toiture',
  finishing: 'Finitions',
  completed: 'Achevé',
}

export function ProgressBar({
  percent,
  stage,
  locale = 'en',
}: {
  percent: number
  stage: string
  locale?: string
}) {
  const isFr = locale === 'fr'
  const clamped = Math.min(100, Math.max(0, Math.round(percent || 0)))
  const stageLabel = isFr ? STAGE_FR[stage] || stage : STAGE_EN[stage] || stage

  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between text-xs font-medium">
        <span className="text-ink">{stageLabel}</span>
        <span className="text-primary">{clamped}%</span>
      </div>
      <div
        className="w-full h-2.5 rounded-full bg-border overflow-hidden"
        role="progressbar"
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-gradient-to-r from-[#0F3B4C] to-[#5E8C8A] transition-all duration-300"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

export function DevelopmentCard({
  development,
  locale = 'en',
}: {
  development: any
  locale?: string
}) {
  const isFr = locale === 'fr'
  const nameStr =
    typeof development.name === 'string'
      ? development.name
      : development.name?.[locale] || development.name?.en || ''
  const locationText = formatLocationText(development.district, development.sector)

  return (
    <Link
      href={{ pathname: '/developments/[slug]', params: { slug: development.slug } } as any}
      className="group block rounded-[18px] border border-border bg-surface shadow-sm hover:border-primary/40 hover:shadow-[0_16px_36px_rgba(15,59,76,0.10)] hover:-translate-y-0.5 transition-all duration-200 overflow-hidden"
    >
      <div className="aspect-[16/10] w-full bg-canvas overflow-hidden">
        <ResponsiveImage
          media={development.cover}
          altFallback={nameStr}
          className="w-full h-full rounded-none border-0"
          imgClassName="group-hover:scale-[1.03] transition-transform duration-300"
        />
      </div>
      <div className="p-6 space-y-4">
        <div className="space-y-1">
          <h3 className="font-display font-semibold text-xl text-ink group-hover:text-primary transition-colors">
            {nameStr}
          </h3>
          <div className="flex items-center gap-1.5 text-sm text-muted">
            <MapPin className="w-4 h-4 text-secondary" />
            <span>{locationText}</span>
          </div>
        </div>

        <ProgressBar
          percent={development.progressPercent || 0}
          stage={development.progressStage || 'planning'}
          locale={locale}
        />

        {development.expectedCompletion && (
          <div className="flex items-center gap-1.5 text-xs text-muted pt-1">
            <Calendar className="w-3.5 h-3.5 text-secondary" />
            <span>
              {isFr ? 'Livraison prévue :' : 'Expected completion:'}{' '}
              {new Date(development.expectedCompletion).toLocaleDateString(
                isFr ? 'fr-FR' : 'en-GB',
                { month: 'short', year: 'numeric' }
              )}
            </span>
          </div>
        )}
      </div>
    </Link>
  )
}

export function Timeline({
  updates,
  locale = 'en',
  altPrefix = 'Development update',
}: {
  updates?: Array<any>
  locale?: string
  altPrefix?: string
}) {
  const isFr = locale === 'fr'
  const sorted = Array.isArray(updates)
    ? [...updates].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
    : []

  if (sorted.length === 0) {
    return (
      <div className="bg-surface border border-border rounded-[16px] p-6 text-sm text-muted">
        {isFr
          ? 'Les prochaines mises à jour d’avancement seront publiées ici.'
          : 'Upcoming progress updates will be posted here as construction advances.'}
      </div>
    )
  }

  return (
    <ol className="relative border-l-2 border-border pl-6 space-y-8">
      {sorted.map((item, idx) => (
        <li key={item.id || idx} className="relative space-y-3">
          <span
            className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-primary border-2 border-canvas"
            aria-hidden="true"
          />
          <div className="text-xs font-medium text-secondary">
            {new Date(item.date).toLocaleDateString(isFr ? 'fr-FR' : 'en-GB', {
              day: 'numeric',
              month: 'long',
              year: 'numeric',
            })}
          </div>
          <h3 className="font-display font-semibold text-lg text-ink">{item.title}</h3>
          {item.body && <p className="text-sm text-muted leading-relaxed">{item.body}</p>}
          {Array.isArray(item.photos) && item.photos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2">
              {item.photos.map((p: any, pIdx: number) => (
                <div key={p.id || pIdx} className="aspect-[16/10] rounded-[14px] overflow-hidden">
                  <ResponsiveImage
                    media={p.photo}
                    altFallback={`${altPrefix} - ${item.title}`}
                    className="w-full h-full"
                  />
                </div>
              ))}
            </div>
          )}
        </li>
      ))}
    </ol>
  )
}
