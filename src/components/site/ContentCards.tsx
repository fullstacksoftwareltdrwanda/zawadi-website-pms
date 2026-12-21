import React from 'react'
import { Link } from '@/i18n/routing'
import { ArrowRight } from 'lucide-react'
import { ResponsiveImage } from './ResponsiveImage'
import { ZawaAccordionList } from '@/components/ui/primitives'

export function ServiceCard({ service, locale }: { service: any; locale: string }) {
  const isFr = locale === 'fr'

  return (
    <Link
      href={{ pathname: '/services/[slug]', params: { slug: service.slug } } as any}
      className="group bg-surface p-6 flex flex-col justify-between gap-4 hover:bg-canvas transition-colors duration-150"
    >
      <div className="space-y-2">
        <h3 className="font-display font-semibold text-lg text-ink group-hover:text-primary transition-colors duration-150">
          {service.title}
        </h3>
        <p className="text-sm text-muted leading-relaxed">{service.summary}</p>
      </div>
      <span className="inline-flex items-center gap-1.5 text-sm font-medium text-primary">
        <span>{isFr ? 'En savoir plus' : 'Learn more'}</span>
        <ArrowRight className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
      </span>
    </Link>
  )
}

export function TestimonialCard({ testimonial }: { testimonial: any }) {
  return (
    <blockquote className="bg-surface border border-border border-l-4 border-l-accent rounded-[12px] p-6 flex flex-col justify-between gap-4">
      <p className="text-[15px] text-ink leading-relaxed">&ldquo;{testimonial.quote}&rdquo;</p>
      <footer className="text-sm">
        <div className="font-semibold text-primary">{testimonial.authorName}</div>
        {testimonial.authorRole && <div className="text-muted text-xs">{testimonial.authorRole}</div>}
      </footer>
    </blockquote>
  )
}

export function TeamCard({ member }: { member: any }) {
  return (
    <div className="bg-surface border border-border rounded-[12px] p-6 flex flex-col sm:flex-row gap-6 items-start">
      {member.photo && (
        <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 rounded-[10px] overflow-hidden border border-border bg-canvas">
          <ResponsiveImage
            media={member.photo}
            altFallback={member.name}
            sizes="120px"
            className="w-full h-full"
          />
        </div>
      )}
      <div className="space-y-1.5">
        <h3 className="font-display font-semibold text-lg text-primary">{member.name}</h3>
        <p className="text-sm font-medium text-secondary">{member.role}</p>
        {member.bio && <p className="text-sm text-muted leading-relaxed pt-1">{member.bio}</p>}
      </div>
    </div>
  )
}

export function FaqAccordion({ items }: { items: Array<{ id?: string; question: string; answer: string }> }) {
  const mapped = items.map((item, idx) => ({
    id: item.id || `faq-${idx}`,
    question: item.question,
    answer: item.answer,
  }))
  return <ZawaAccordionList items={mapped} />
}
