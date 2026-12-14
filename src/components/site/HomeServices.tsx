import React from 'react'
import {
  Home,
  TrendingUp,
  KeyRound,
  Building2,
  Calculator,
  MapPin,
} from 'lucide-react'

export function HomeServices({ locale }: { locale: string }) {
  const isFr = locale === 'fr'

  const services = [
    {
      icon: Home,
      title: isFr ? 'Ventes, achats et locations' : 'Sales, purchases and rentals',
      desc: isFr
        ? 'Nous vous aidons à acheter, vendre ou louer maisons, appartements, studios et bureaux.'
        : 'We help you buy, sell, or rent houses, apartments, studios, and commercial spaces.',
    },
    {
      icon: TrendingUp,
      title: isFr ? "Services d'investissement" : 'Investment services',
      desc: isFr
        ? 'Des conseils sur l’immobilier comme investissement, du choix du site au rendement attendu.'
        : 'Advice on property as an investment, from choosing the location to expected returns.',
    },
    {
      icon: KeyRound,
      title: isFr ? 'Gestion immobilière et locative' : 'Property and rental management',
      desc: isFr
        ? 'Nous veillons sur vos biens : annonces, baux, entretien et rapports mensuels.'
        : 'We look after properties for owners: listings, leases, maintenance, and monthly reports.',
    },
    {
      icon: Building2,
      title: isFr ? 'Promotion immobilière' : 'Property development',
      desc: isFr
        ? 'De la parcelle au bâtiment achevé, nous aidons à planifier, construire et valoriser.'
        : 'From a plot of land to a finished building, we help plan, build, and sell new developments.',
    },
    {
      icon: Calculator,
      title: isFr ? 'Évaluation immobilière' : 'Property valuation',
      desc: isFr
        ? 'Des évaluations claires et rigoureuses pour une vente, un achat, un prêt ou un projet.'
        : 'Clear and careful valuations for sales, purchases, loans, and planning.',
    },
    {
      icon: MapPin,
      title: isFr ? 'Recherche et évaluation de terrains' : 'Land sourcing and evaluation',
      desc: isFr
        ? 'Nous identifions des terrains adaptés partout au Rwanda et les évaluons avant votre engagement.'
        : 'We find suitable land across Rwanda and assess it before you commit.',
    },
  ]

  return (
    <section className="max-w-[1200px] mx-auto px-6 space-y-8">
      <div className="text-center max-w-xl mx-auto space-y-2">
        <h2 className="font-display font-bold text-3xl text-primary">
          {isFr ? 'Nos services' : 'Our services'}
        </h2>
        <p className="text-sm text-muted">
          {isFr
            ? 'Une prise en charge complète pour vos projets immobiliers au Rwanda.'
            : 'Comprehensive real estate expertise across Rwanda.'}
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {services.map((s, idx) => {
          const Icon = s.icon
          return (
            <div
              key={idx}
              className="p-6 bg-surface rounded-[16px] border border-border shadow-sm space-y-3"
            >
              <div className="w-10 h-10 rounded-[10px] bg-canvas flex items-center justify-center text-primary">
                <Icon size={20} />
              </div>
              <h3 className="font-display font-semibold text-lg text-ink">
                {s.title}
              </h3>
              <p className="text-sm text-muted leading-relaxed">{s.desc}</p>
            </div>
          )
        })}
      </div>
    </section>
  )
}
