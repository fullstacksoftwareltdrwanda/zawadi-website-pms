import React from 'react'
import { Link } from '@/i18n/routing'
import {
  Home,
  TrendingUp,
  KeyRound,
  Building2,
  Calculator,
  Map as MapIcon,
  Quote,
} from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { ZawaAccordionList } from '@/components/ui/primitives'

const SERVICE_ICONS: Record<string, React.ComponentType<any>> = {
  home: Home,
  'trending-up': TrendingUp,
  'key-round': KeyRound,
  'building-2': Building2,
  calculator: Calculator,
  map: MapIcon,
}

export function ServiceCard({ service, locale = 'en' }: { service: any; locale?: string }) {
  const Icon = SERVICE_ICONS[service.icon] || Home
  const isFr = locale === 'fr'

  return (
    <Link
      href={{ pathname: '/services/[slug]', params: { slug: service.slug } } as any}
      className="group block p-6 bg-surface rounded-[18px] border border-border shadow-sm hover:border-primary/40 hover:shadow-[0_14px_32px_rgba(15,59,76,0.09)] hover:-translate-y-0.5 transition-all duration-200 space-y-3"
    >
      <div className="w-11 h-11 rounded-[12px] bg-primary/8 text-primary flex items-center justify-center group-hover:bg-primary group-hover:text-white transition-colors">
        <Icon className="w-5 h-5" />
      </div>
      <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors">
        {service.title}
      </h3>
      <p className="text-sm text-muted leading-relaxed">{service.summary}</p>
      <span className="inline-block text-xs font-semibold text-primary pt-1 group-hover:underline">
        {isFr ? 'En savoir plus →' : 'Read more →'}
      </span>
    </Link>
  )
}

export function TeamCard({ member }: { member: any }) {
  const initials = String(member.name || 'ZH')
    .split(/\s+/)
    .slice(0, 2)
    .map((part: string) => part[0]?.toUpperCase() || '')
    .join('')

  return (
    <div className="bg-surface border border-border p-6 sm:p-8 rounded-[16px] shadow-sm flex flex-col sm:flex-row items-center gap-6">
      {member.photo ? (
        <div className="w-24 h-24 rounded-full overflow-hidden shrink-0 border border-border">
          <ResponsiveImage
            media={member.photo}
            altFallback={member.name}
            sizes="120px"
            className="w-full h-full"
          />
        </div>
      ) : (
        <div className="w-24 h-24 rounded-full bg-primary text-white flex items-center justify-center font-display font-bold text-2xl shrink-0">
          {initials}
        </div>
      )}
      <div className="space-y-1.5 text-center sm:text-left">
        <h3 className="font-display font-bold text-xl text-ink">{member.name}</h3>
        <p className="text-sm font-medium text-secondary">{member.role}</p>
        {member.bio && <p className="text-sm text-muted leading-relaxed">{member.bio}</p>}
      </div>
    </div>
  )
}

export function TestimonialCard({ testimonial }: { testimonial: any }) {
  return (
    <div className="bg-surface border border-border p-6 rounded-[16px] shadow-sm flex flex-col justify-between gap-5">
      <div className="space-y-3">
        <Quote className="w-6 h-6 text-accent" aria-hidden="true" />
        <p className="text-ink leading-relaxed text-[15px]">{testimonial.quote}</p>
      </div>
      <div className="flex items-center gap-3 pt-2 border-t border-border">
        {testimonial.photo ? (
          <div className="w-10 h-10 rounded-full overflow-hidden shrink-0">
            <ResponsiveImage
              media={testimonial.photo}
              altFallback={testimonial.authorName}
              sizes="64px"
              className="w-full h-full"
            />
          </div>
        ) : (
          <div className="w-10 h-10 rounded-full bg-canvas border border-border text-primary font-display font-semibold text-sm flex items-center justify-center shrink-0">
            {String(testimonial.authorName || 'Z')[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <div className="font-medium text-sm text-ink">{testimonial.authorName}</div>
          {testimonial.authorRole && (
            <div className="text-xs text-muted">{testimonial.authorRole}</div>
          )}
        </div>
      </div>
    </div>
  )
}

export function FaqAccordion({
  items,
}: {
  items: Array<{ id?: string; question: string; answer: string }>
}) {
  if (!Array.isArray(items) || items.length === 0) return null
  return (
    <ZawaAccordionList
      items={items.map((item, idx) => ({
        id: String(item.id || idx),
        question: item.question,
        answer: item.answer,
      }))}
    />
  )
}
