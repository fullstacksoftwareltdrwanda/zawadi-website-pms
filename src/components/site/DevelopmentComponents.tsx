import React from 'react'
import { Link } from '@/i18n/routing'
import { MapPin, Calendar, ArrowUpRight, Layers } from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { ZawaBadge } from '@/components/ui/badge'
import { formatLocationText } from '@/lib/locations'

const STAGE_EN: Record<string, string> = {
  planning: 'Planning',
  foundation: 'Foundation',
  structure: 'Structure',
  roofing: 'Roofing',
  finishing: 'Finishing & Interior Fit-Out',
  completed: 'Completed',
}

const STAGE_FR: Record<string, string> = {
  planning: 'Planification',
  foundation: 'Fondations',
  structure: 'Structure',
  roofing: 'Toiture',
  finishing: 'Finitions & aménagement',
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
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs font-semibold">
        <span className="text-ink">{stageLabel}</span>
        <span className="text-primary tabular-nums">{clamped}%</span>
      </div>
      <div
        className="w-full h-2 rounded-full bg-stone overflow-hidden border border-border"
        role="progressbar"
        aria-label={isFr ? 'Avancement du projet' : 'Construction progress'}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
      >
        <div
          className="h-full rounded-full bg-[#1F6E8C] transition-[width] duration-300 ease-[cubic-bezier(0.22,1,0.36,1)]"
          style={{ width: `${clamped}%` }}
        />
      </div>
    </div>
  )
}

export function DevelopmentCard({
  development,
  locale = 'en',
  priority = false,
  featured = false,
}: {
  development: any
  locale?: string
  priority?: boolean
  featured?: boolean
}) {
  const isFr = locale === 'fr'
  const nameStr =
    typeof development.name === 'string'
      ? development.name
      : development.name?.[locale] || development.name?.en || ''
  const descStr =
    typeof development.description === 'string'
      ? development.description
      : development.description?.[locale] || development.description?.en || ''
  const locationText = formatLocationText(development.district, development.sector)
  const percent = Math.min(100, Math.max(0, Math.round(development.progressPercent || 0)))
  const stage = development.progressStage || 'planning'
  const stageLabel = isFr ? STAGE_FR[stage] || stage : STAGE_EN[stage] || stage
  const updatesCount = Array.isArray(development.updates) ? development.updates.length : 0

  if (featured) {
    return (
      <Link
        href={{ pathname: '/developments/[slug]', params: { slug: development.slug } } as any}
        className="group grid grid-cols-1 lg:grid-cols-12 rounded-[12px] border border-border bg-surface hover:border-primary/45 transition-colors duration-150 overflow-hidden"
      >
        <div className="relative lg:col-span-6 aspect-[16/10] lg:aspect-auto lg:min-h-[320px] w-full bg-canvas overflow-hidden">
          <ResponsiveImage
            media={development.cover}
            altFallback={nameStr}
            priority
            sizes="(max-width: 1024px) 100vw, 50vw"
            className="w-full h-full rounded-none border-0"
            imgClassName="group-hover:scale-[1.03] transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
          />
          <div className="absolute top-3 left-3">
            <ZawaBadge tone="solid-dark" dot="bg-[#5AB2D1]">
              {isFr ? 'En cours' : 'In progress'}
            </ZawaBadge>
          </div>
          <div className="absolute top-3 right-3">
            <ZawaBadge tone="solid-light" className="tabular-nums text-primary">
              {percent}%
            </ZawaBadge>
          </div>
        </div>

        <div className="lg:col-span-6 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <div className="space-y-1.5">
              <div className="text-xs font-semibold uppercase tracking-wider text-secondary">
                {stageLabel}
              </div>
              <h3 className="font-display font-bold text-2xl sm:text-3xl text-primary">
                {nameStr}
              </h3>
              <div className="flex items-center gap-1.5 text-sm text-muted">
                <MapPin className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />
                <span>{locationText}</span>
              </div>
            </div>

            {descStr && (
              <p className="text-sm sm:text-[15px] text-ink/85 leading-relaxed line-clamp-4 whitespace-pre-line">
                {descStr}
              </p>
            )}

            <ProgressBar percent={percent} stage={stage} locale={locale} />
          </div>

          <div className="pt-4 border-t border-border flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm">
            <div className="flex flex-wrap items-center gap-4 text-muted">
              {development.expectedCompletion && (
                <span className="inline-flex items-center gap-1.5">
                  <Calendar className="w-4 h-4 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                  {new Date(development.expectedCompletion).toLocaleDateString(
                    isFr ? 'fr-FR' : 'en-GB',
                    { month: 'short', year: 'numeric' }
                  )}
                </span>
              )}
              {updatesCount > 0 && (
                <span className="inline-flex items-center gap-1.5">
                  <Layers className="w-4 h-4 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                  {updatesCount} {isFr ? 'étapes' : 'milestones'}
                </span>
              )}
            </div>
            <span className="inline-flex items-center gap-1.5 font-semibold text-primary">
              <span>{isFr ? 'Voir plans & unités' : 'View plans & units'}</span>
              <ArrowUpRight className="w-4 h-4 text-accent" strokeWidth={1.75} aria-hidden="true" />
            </span>
          </div>
        </div>
      </Link>
    )
  }

  return (
    <Link
      href={{ pathname: '/developments/[slug]', params: { slug: development.slug } } as any}
      className="group flex flex-col rounded-[12px] border border-border bg-surface hover:border-primary/45 transition-colors duration-150 overflow-hidden"
    >
      <div className="relative aspect-[4/3] w-full bg-canvas overflow-hidden">
        <ResponsiveImage
          media={development.cover}
          altFallback={nameStr}
          priority={priority}
          className="w-full h-full rounded-none border-0"
          imgClassName="group-hover:scale-[1.03] transition-transform duration-[600ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
        />
        <div className="absolute top-3 left-3">
          <ZawaBadge tone="solid-dark" dot="bg-[#5AB2D1]">
            {isFr ? 'En cours' : 'In progress'}
          </ZawaBadge>
        </div>
        <div className="absolute top-3 right-3">
          <ZawaBadge tone="solid-light" className="tabular-nums text-primary">
            {percent}%
          </ZawaBadge>
        </div>
      </div>

      <div className="flex-1 flex flex-col justify-between p-5 space-y-4">
        <div className="space-y-3">
          <div className="space-y-1">
            <div className="text-[11px] font-semibold uppercase tracking-wider text-secondary">
              {stageLabel}
            </div>
            <h3 className="font-display font-bold text-xl text-ink group-hover:text-primary transition-colors duration-150">
              {nameStr}
            </h3>
            <div className="flex items-center gap-1.5 text-sm text-muted">
              <MapPin className="w-4 h-4 text-secondary shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{locationText}</span>
            </div>
          </div>

          {descStr && (
            <p className="text-sm text-muted leading-relaxed line-clamp-2">{descStr}</p>
          )}

          <ProgressBar percent={percent} stage={stage} locale={locale} />
        </div>

        <div className="pt-3 border-t border-border flex items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-3 text-muted">
            {development.expectedCompletion && (
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="w-3.5 h-3.5 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                {new Date(development.expectedCompletion).toLocaleDateString(
                  isFr ? 'fr-FR' : 'en-GB',
                  { month: 'short', year: 'numeric' }
                )}
              </span>
            )}
            {updatesCount > 0 && (
              <span className="inline-flex items-center gap-1">
                <Layers className="w-3.5 h-3.5 text-secondary" strokeWidth={1.75} aria-hidden="true" />
                {updatesCount} {isFr ? 'étapes' : 'milestones'}
              </span>
            )}
          </div>
          <span className="inline-flex items-center gap-1 font-semibold text-primary">
            <span>{isFr ? 'Voir' : 'View'}</span>
            <ArrowUpRight className="w-3.5 h-3.5 text-accent" strokeWidth={1.75} aria-hidden="true" />
          </span>
        </div>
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
      <div className="bg-surface border border-border rounded-[12px] p-6 text-sm text-muted">
        {isFr
          ? 'Les prochaines mises à jour d’avancement seront publiées ici.'
          : 'Progress updates will be posted here as construction advances.'}
      </div>
    )
  }

  return (
    <ol className="relative border-l-2 border-accent/45 pl-6 sm:pl-8 space-y-8">
      {sorted.map((item, idx) => (
        <li
          key={item.id || idx}
          className="relative bg-surface border border-border rounded-[12px] p-5 sm:p-6 space-y-4"
        >
          <span
            className="absolute -left-[33px] sm:-left-[41px] top-6 w-3.5 h-3.5 rounded-full bg-primary border-2 border-accent"
            aria-hidden="true"
          />
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[6px] bg-canvas border border-border text-xs font-semibold text-secondary">
              <Calendar className="w-3.5 h-3.5 text-primary" strokeWidth={1.75} aria-hidden="true" />
              <span>
                {new Date(item.date).toLocaleDateString(isFr ? 'fr-FR' : 'en-GB', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                })}
              </span>
            </div>
            {Array.isArray(item.photos) && item.photos.length > 0 && (
              <span className="text-xs font-medium text-muted tabular-nums">
                {item.photos.length} {isFr ? 'visuels' : 'visuals'}
              </span>
            )}
          </div>
          <h3 className="font-display font-semibold text-xl text-primary">{item.title}</h3>
          {item.body && (
            <p className="text-sm sm:text-[15px] text-ink/85 leading-relaxed whitespace-pre-line">
              {item.body}
            </p>
          )}
          {Array.isArray(item.photos) && item.photos.length > 0 && (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 pt-1">
              {item.photos.map((p: any, pIdx: number) => (
                <div
                  key={p.id || pIdx}
                  className="aspect-[16/10] rounded-[10px] overflow-hidden border border-border bg-canvas"
                >
                  <ResponsiveImage
                    media={p.photo}
                    altFallback={`${altPrefix} - ${item.title}`}
                    sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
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
