import 'dotenv/config'
import { getPayload } from 'payload'
import config from '../src/payload.config'

function makeLexicalParagraphs(paragraphs: string[]) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: paragraphs.map((text) => ({
        type: 'paragraph',
        format: '' as const,
        indent: 0,
        version: 1,
        direction: 'ltr' as const,
        textFormat: 0,
        children: [
          {
            detail: 0,
            format: 0,
            mode: 'normal',
            style: '',
            text,
            type: 'text',
            version: 1,
          },
        ],
      })),
    },
  }
}

async function seed() {
  const payload = await getPayload({ config })

  console.log('--- Starting ZAWADI HOMES Seed ---')

  // 1. Seed Provinces and 30 Districts (Section 7.3)
  const provinces = [
    { name: 'Kigali City', slug: 'kigali-city' },
    { name: 'Northern Province', slug: 'northern-province' },
    { name: 'Southern Province', slug: 'southern-province' },
    { name: 'Eastern Province', slug: 'eastern-province' },
    { name: 'Western Province', slug: 'western-province' },
  ]

  const provinceDocs: Record<string, any> = {}

  for (const prov of provinces) {
    const existing = await payload.find({
      collection: 'locations',
      where: { and: [{ slug: { equals: prov.slug } }, { level: { equals: 'province' } }] },
      overrideAccess: true,
    })

    if (existing.totalDocs === 0) {
      const doc = await payload.create({
        collection: 'locations',
        overrideAccess: true,
        data: { name: prov.name, slug: prov.slug, level: 'province' },
      })
      provinceDocs[prov.name] = doc.id
    } else {
      provinceDocs[prov.name] = existing.docs[0].id
    }
  }

  const districts = [
    { name: 'Gasabo', slug: 'gasabo', province: 'Kigali City' },
    { name: 'Kicukiro', slug: 'kicukiro', province: 'Kigali City' },
    { name: 'Nyarugenge', slug: 'nyarugenge', province: 'Kigali City' },
    { name: 'Burera', slug: 'burera', province: 'Northern Province' },
    { name: 'Gakenke', slug: 'gakenke', province: 'Northern Province' },
    { name: 'Gicumbi', slug: 'gicumbi', province: 'Northern Province' },
    { name: 'Musanze', slug: 'musanze', province: 'Northern Province' },
    { name: 'Rulindo', slug: 'rulindo', province: 'Northern Province' },
    { name: 'Gisagara', slug: 'gisagara', province: 'Southern Province' },
    { name: 'Huye', slug: 'huye', province: 'Southern Province' },
    { name: 'Kamonyi', slug: 'kamonyi', province: 'Southern Province' },
    { name: 'Muhanga', slug: 'muhanga', province: 'Southern Province' },
    { name: 'Nyamagabe', slug: 'nyamagabe', province: 'Southern Province' },
    { name: 'Nyanza', slug: 'nyanza', province: 'Southern Province' },
    { name: 'Nyaruguru', slug: 'nyaruguru', province: 'Southern Province' },
    { name: 'Ruhango', slug: 'ruhango', province: 'Southern Province' },
    { name: 'Bugesera', slug: 'bugesera', province: 'Eastern Province' },
    { name: 'Gatsibo', slug: 'gatsibo', province: 'Eastern Province' },
    { name: 'Kayonza', slug: 'kayonza', province: 'Eastern Province' },
    { name: 'Kirehe', slug: 'kirehe', province: 'Eastern Province' },
    { name: 'Ngoma', slug: 'ngoma', province: 'Eastern Province' },
    { name: 'Nyagatare', slug: 'nyagatare', province: 'Eastern Province' },
    { name: 'Rwamagana', slug: 'rwamagana', province: 'Eastern Province' },
    { name: 'Karongi', slug: 'karongi', province: 'Western Province' },
    { name: 'Ngororero', slug: 'ngororero', province: 'Western Province' },
    { name: 'Nyabihu', slug: 'nyabihu', province: 'Western Province' },
    { name: 'Nyamasheke', slug: 'nyamasheke', province: 'Western Province' },
    { name: 'Rubavu', slug: 'rubavu', province: 'Western Province' },
    { name: 'Rusizi', slug: 'rusizi', province: 'Western Province' },
    { name: 'Rutsiro', slug: 'rutsiro', province: 'Western Province' },
  ]

  for (const dist of districts) {
    const existing = await payload.find({
      collection: 'locations',
      where: { and: [{ slug: { equals: dist.slug } }, { level: { equals: 'district' } }] },
      overrideAccess: true,
    })

    if (existing.totalDocs === 0) {
      await payload.create({
        collection: 'locations',
        overrideAccess: true,
        data: {
          name: dist.name,
          slug: dist.slug,
          level: 'district',
          parent: provinceDocs[dist.province],
        },
      })
    }
  }

  // 2. Seed Features EN & FR (Section 7.4)
  const featuresList = [
    { en: 'Parking', fr: 'Parking', slug: 'parking', icon: 'parking-circle', sort: 1 },
    { en: 'Water supply', fr: 'Approvisionnement en eau', slug: 'water-supply', icon: 'droplet', sort: 2 },
    { en: 'Electricity', fr: 'Électricité', slug: 'electricity', icon: 'zap', sort: 3 },
    { en: 'Security', fr: 'Sécurité', slug: 'security', icon: 'shield-check', sort: 4 },
    { en: 'Garden', fr: 'Jardin', slug: 'garden', icon: 'trees', sort: 5 },
    { en: 'Internet ready', fr: 'Prêt pour internet', slug: 'internet-ready', icon: 'wifi', sort: 6 },
    { en: 'Balcony', fr: 'Balcon', slug: 'balcony', icon: 'fence', sort: 7 },
    { en: 'Generator', fr: 'Groupe électrogène', slug: 'generator', icon: 'battery-charging', sort: 8 },
    { en: 'Solar', fr: 'Solaire', slug: 'solar', icon: 'sun', sort: 9 },
    { en: 'Furnished', fr: 'Meublé', slug: 'furnished', icon: 'armchair', sort: 10 },
    { en: 'Gated', fr: 'Clôturé', slug: 'gated', icon: 'lock', sort: 11 },
    { en: 'Borehole', fr: 'Forage', slug: 'borehole', icon: 'waves', sort: 12 },
  ]

  for (const f of featuresList) {
    const existing = await payload.find({
      collection: 'features',
      where: { slug: { equals: f.slug } },
      overrideAccess: true,
    })

    let featId = existing.docs[0]?.id
    if (!featId) {
      const created = await payload.create({
        collection: 'features',
        locale: 'en',
        overrideAccess: true,
        data: { name: f.en, slug: f.slug, kind: 'feature', icon: f.icon as any, sort: f.sort },
      })
      featId = created.id
    }
    await payload.update({
      collection: 'features',
      id: featId,
      locale: 'fr',
      overrideAccess: true,
      data: { name: f.fr },
    })
  }

  // 3. Seed 6 Services EN & FR (Section 17.4)
  const servicesList = [
    {
      enTitle: 'Sales, purchases and rentals',
      frTitle: 'Ventes, achats et locations',
      slug: 'sales-purchases-rentals',
      enSummary:
        'We help you buy, sell, or rent houses, apartments, studios, offices, and commercial spaces, with honest advice at every step.',
      frSummary:
        'Nous vous aidons à acheter, vendre ou louer maisons, appartements, studios, bureaux et espaces commerciaux, avec des conseils honnêtes à chaque étape.',
      icon: 'home',
      sort: 1,
    },
    {
      enTitle: 'Investment services',
      frTitle: "Services d'investissement",
      slug: 'investment-services',
      enSummary:
        'Advice on property as an investment, from choosing the location to understanding the expected return.',
      frSummary:
        "Des conseils sur l'immobilier comme investissement, du choix de l'emplacement à la compréhension du rendement attendu.",
      icon: 'trending-up',
      sort: 2,
    },
    {
      enTitle: 'Property and rental management',
      frTitle: 'Gestion immobilière et locative',
      slug: 'property-rental-management',
      enSummary:
        'We look after properties for owners: listings, leases, maintenance, and monthly reports.',
      frSummary:
        'Nous veillons sur vos biens : annonces, baux, entretien et rapports mensuels.',
      icon: 'key-round',
      sort: 3,
    },
    {
      enTitle: 'Property development',
      frTitle: 'Promotion immobilière',
      slug: 'property-development',
      enSummary:
        'From a plot of land to a finished building, we help plan, build, and sell or let new developments.',
      frSummary:
        'De la parcelle au bâtiment achevé, nous aidons à planifier, construire et commercialiser ou louer de nouveaux projets.',
      icon: 'building-2',
      sort: 4,
    },
    {
      enTitle: 'Property valuation',
      frTitle: 'Évaluation immobilière',
      slug: 'property-valuation',
      enSummary: 'Clear and careful valuations for sales, purchases, loans, and planning.',
      frSummary:
        'Des évaluations claires et rigoureuses pour une vente, un achat, un prêt ou un projet.',
      icon: 'calculator',
      sort: 5,
    },
    {
      enTitle: 'Land sourcing and evaluation',
      frTitle: 'Recherche et évaluation de terrains',
      slug: 'land-sourcing-evaluation',
      enSummary: 'We find suitable land across Rwanda and assess it before you commit.',
      frSummary:
        'Nous identifions des terrains adaptés partout au Rwanda et les évaluons avant votre engagement.',
      icon: 'map',
      sort: 6,
    },
  ]

  for (const s of servicesList) {
    const existing = await payload.find({
      collection: 'services',
      where: { slug: { equals: s.slug } },
      overrideAccess: true,
    })

    let srvId = existing.docs[0]?.id
    if (!srvId) {
      const created = await payload.create({
        collection: 'services',
        locale: 'en',
        overrideAccess: true,
        data: {
          title: s.enTitle,
          slug: s.slug,
          summary: s.enSummary,
          body: makeLexicalParagraphs([s.enSummary]),
          icon: s.icon as any,
          sort: s.sort,
          published: true,
        },
      })
      srvId = created.id
    }
    await payload.update({
      collection: 'services',
      id: srvId,
      locale: 'fr',
      overrideAccess: true,
      data: {
        title: s.frTitle,
        summary: s.frSummary,
        body: makeLexicalParagraphs([s.frSummary]),
      },
    })
  }

  // 4. Seed Michelle Samatha (Team member, draft/unpublished until approved per Section 17.10)
  const existingTeam = await payload.find({
    collection: 'team-members',
    where: { name: { equals: 'Michelle Samatha' } },
    overrideAccess: true,
  })

  let teamId = existingTeam.docs[0]?.id
  if (!teamId) {
    const createdTeam = await payload.create({
      collection: 'team-members',
      locale: 'en',
      overrideAccess: true,
      data: {
        name: 'Michelle Samatha',
        role: 'Owner',
        bio: "Michelle Samatha is the owner of ZAWADI HOMES. She leads the company's sales, rentals, and property management work across Kigali and Rwanda.",
        sort: 1,
        published: false,
      },
    })
    teamId = createdTeam.id
  }
  await payload.update({
    collection: 'team-members',
    id: teamId,
    locale: 'fr',
    overrideAccess: true,
    data: {
      role: 'Propriétaire',
      bio: 'Michelle Samatha est la propriétaire de ZAWADI HOMES. Elle dirige les activités de vente, de location et de gestion immobilière à Kigali et dans tout le Rwanda.',
    },
  })

  // 5. Seed Settings (Section 7.11 & 17.1)
  const openingHours = [
    'Monday',
    'Tuesday',
    'Wednesday',
    'Thursday',
    'Friday',
    'Saturday',
    'Sunday',
  ].map((day) => ({ day, open: '08:00', close: '17:00', closed: false }))

  await payload.updateGlobal({
    slug: 'settings',
    overrideAccess: true,
    context: { skipSettingsHook: true },
    data: {
      name: 'ZAWADI HOMES',
      taglineEn: 'Beyond Property. Building Legacy.',
      taglineFr: 'Au-delà de la propriété. Bâtir un héritage.',
      addressText: 'Kigali, Rwanda',
      mapCentreLat: -1.9441,
      mapCentreLng: 30.0619,
      openingHours,
      whatsappNumber: '250788211515',
      callNumber: '+250 788 211 515',
      email: 'info@zawa.rw',
      rwfPerUsd: 1400,
      watermarkEnabled: true,
      watermarkPosition: 'bottom-left',
      watermarkWidthPercent: 22,
      adminRecipients: 'info@zawa.rw',
      instantVisitAlerts: false,
      dailyDigestEnabled: true,
      digestHour: 18,
      visitDays: 365,
      inquiryDays: 730,
    },
  })

  // 6. Seed Navigation EN & FR (Section 17.2) - preserve array row IDs so EN text isn't overwritten
  const enNav = await payload.updateGlobal({
    slug: 'navigation',
    locale: 'en',
    overrideAccess: true,
    data: {
      headerLinks: [
        { label: 'Properties', type: 'url', url: '/properties' },
        { label: 'Developments', type: 'url', url: '/developments' },
        { label: 'Services', type: 'url', url: '/services' },
        { label: 'Blog', type: 'url', url: '/blog' },
        { label: 'About', type: 'url', url: '/about' },
        { label: 'Contact', type: 'url', url: '/contact' },
      ],
      footerColumns: [
        {
          title: 'Company',
          links: [
            { label: 'About', url: '/about' },
            { label: 'Services', url: '/services' },
            { label: 'Developments', url: '/developments' },
            { label: 'Blog', url: '/blog' },
          ],
        },
        {
          title: 'Visitors',
          links: [
            { label: 'Properties', url: '/properties' },
            { label: 'FAQs', url: '/faqs' },
            { label: 'Fees', url: '/fees' },
            { label: 'Contact', url: '/contact' },
          ],
        },
        {
          title: 'Legal',
          links: [
            { label: 'Privacy', url: '/privacy' },
            { label: 'Terms', url: '/terms' },
          ],
        },
      ],
      footerText: 'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw · +250 788 211 515',
    },
  })

  const frHeaderLabels = ['Biens', 'Développements', 'Services', 'Blog', 'À propos', 'Contact']
  const frFooterData = [
    { title: 'Entreprise', links: ['À propos', 'Services', 'Développements', 'Blog'] },
    { title: 'Visiteurs', links: ['Biens', 'FAQ', 'Frais', 'Contact'] },
    { title: 'Légal', links: ['Confidentialité', 'Conditions'] },
  ]

  await payload.updateGlobal({
    slug: 'navigation',
    locale: 'fr',
    overrideAccess: true,
    data: {
      headerLinks: (enNav.headerLinks || []).map((row: any, i: number) => ({
        id: row.id,
        label: frHeaderLabels[i] || row.label,
        type: row.type,
        url: row.url,
      })),
      footerColumns: (enNav.footerColumns || []).map((col: any, cIdx: number) => ({
        id: col.id,
        title: frFooterData[cIdx]?.title || col.title,
        links: (col.links || []).map((lnk: any, lIdx: number) => ({
          id: lnk.id,
          label: frFooterData[cIdx]?.links[lIdx] || lnk.label,
          url: lnk.url,
        })),
      })),
      footerText: 'ZAWADI HOMES · Kigali, Rwanda · info@zawa.rw · +250 788 211 515',
    },
  })

  // 7. Seed Launch Pages EN & FR (Section 17.11)
  const seededPages = [
    {
      slug: 'home',
      frSlug: 'accueil',
      enTitle: 'Home',
      frTitle: 'Accueil',
      enLayout: [
        {
          blockType: 'hero',
          heading: 'Beyond Property. Building Legacy.',
          text: 'Houses, apartments, land, and investments in Kigali and across Rwanda, with clear advice from the first visit to the final key.',
          primaryButtonText: 'Browse properties',
          primaryButtonUrl: '/properties',
          secondaryButtonText: 'Message us on WhatsApp',
        },
        { blockType: 'featuredProperties', heading: 'Featured properties', count: 6, mode: 'featured' },
        { blockType: 'developmentsStrip', heading: 'Developments in progress', count: 3 },
        { blockType: 'categoryTiles', heading: 'Explore by category' },
        { blockType: 'servicesGrid', heading: 'Our services' },
        {
          blockType: 'ctaBanner',
          heading: 'About ZAWADI HOMES',
          text: 'Our name means gift. A home is something passed from one generation to the next, so we treat every property as a lasting decision.',
          buttonLabel: 'Read about us',
          buttonType: 'url',
          buttonUrl: '/about',
        },
        { blockType: 'testimonials', heading: 'What clients say' },
        { blockType: 'newsletter', heading: 'Get new listings by email', text: "We'll send a confirmation link first." },
        { blockType: 'contactDetails', heading: 'Contact ZAWADI HOMES' },
      ],
      frLayout: [
        {
          blockType: 'hero',
          heading: 'Au-delà de la propriété. Bâtir un héritage.',
          text: 'Maisons, appartements, terrains et investissements à Kigali et partout au Rwanda, avec des conseils clairs de la première visite à la remise des clés.',
          primaryButtonText: 'Voir les biens',
          primaryButtonUrl: '/properties',
          secondaryButtonText: 'Écrivez-nous sur WhatsApp',
        },
        { blockType: 'featuredProperties', heading: 'Biens en vedette', count: 6, mode: 'featured' },
        { blockType: 'developmentsStrip', heading: 'Projets immobiliers en cours', count: 3 },
        { blockType: 'categoryTiles', heading: 'Parcourir par catégorie' },
        { blockType: 'servicesGrid', heading: 'Nos services' },
        {
          blockType: 'ctaBanner',
          heading: 'À propos de ZAWADI HOMES',
          text: 'Notre nom signifie « cadeau ». Un logement se transmet d’une génération à la suivante, et nous traitons chaque bien comme une décision durable.',
          buttonLabel: 'Découvrir notre histoire',
          buttonType: 'url',
          buttonUrl: '/about',
        },
        { blockType: 'testimonials', heading: 'Témoignages' },
        { blockType: 'newsletter', heading: 'Recevez les nouvelles annonces par e-mail', text: "Nous vous enverrons d'abord un lien de confirmation." },
        { blockType: 'contactDetails', heading: 'Contacter ZAWADI HOMES' },
      ],
    },
    {
      slug: 'about',
      frSlug: 'a-propos',
      enTitle: 'About ZAWADI HOMES',
      frTitle: 'À propos de ZAWADI HOMES',
      enLayout: [
        {
          blockType: 'hero',
          heading: 'Beyond Property. Building Legacy.',
          text: 'ZAWADI HOMES is a property company based in Kigali, Rwanda.',
        },
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            'ZAWADI HOMES is a property company based in Kigali, Rwanda. We help people buy, sell, rent, invest in, and manage property, with a focus on premium, local, and country-wide land and homes.',
            'Our name means gift. A home is something passed from one generation to the next, so we treat every property as a lasting decision.',
          ]),
        },
        { blockType: 'team', heading: 'Team' },
        { blockType: 'testimonials', heading: 'Testimonials' },
        {
          blockType: 'ctaBanner',
          heading: 'Looking for property in Kigali or across Rwanda?',
          buttonLabel: 'Contact us',
          buttonType: 'url',
          buttonUrl: '/contact',
        },
      ],
      frLayout: [
        {
          blockType: 'hero',
          heading: 'Au-delà de la propriété. Bâtir un héritage.',
          text: 'ZAWADI HOMES est une entreprise immobilière basée à Kigali, au Rwanda.',
        },
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            "ZAWADI HOMES est une entreprise immobilière basée à Kigali, au Rwanda. Nous aidons à acheter, vendre, louer, investir et gérer des biens, avec un accent sur les terrains et les logements haut de gamme, locaux et à l'échelle du pays.",
            'Notre nom signifie « cadeau ». Un logement se transmet d’une génération à la suivante, et nous traitons chaque bien comme une décision durable.',
          ]),
        },
        { blockType: 'team', heading: 'Équipe' },
        { blockType: 'testimonials', heading: 'Témoignages' },
        {
          blockType: 'ctaBanner',
          heading: 'Vous recherchez un bien à Kigali ou partout au Rwanda ?',
          buttonLabel: 'Contactez-nous',
          buttonType: 'url',
          buttonUrl: '/contact',
        },
      ],
    },
    {
      slug: 'services',
      frSlug: 'services',
      enTitle: 'Our services',
      frTitle: 'Nos services',
      enLayout: [{ blockType: 'servicesGrid', heading: 'Our services' }],
      frLayout: [{ blockType: 'servicesGrid', heading: 'Nos services' }],
    },
    {
      slug: 'contact',
      frSlug: 'contact',
      enTitle: 'Contact ZAWADI HOMES',
      frTitle: 'Contacter ZAWADI HOMES',
      enLayout: [{ blockType: 'contactDetails', heading: 'Contact details and hours' }],
      frLayout: [{ blockType: 'contactDetails', heading: 'Coordonnées et horaires' }],
    },
    {
      slug: 'fees',
      frSlug: 'frais',
      enTitle: 'Visit and booking fees: refunds and cancellations',
      frTitle: 'Frais de visite et de réservation : remboursements et annulations',
      enLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            'Visit fee. A visit fee covers the arrangement and accompanied viewing of a property. Each property page shows its fee before you contact us. Cancel at least 24 hours before the visit for a full refund. Cancel later or do not attend without notice and the fee is not refunded. If ZAWADI HOMES cancels a visit, you receive a full refund.',
            'Booking fee. A booking fee reserves a specific property for you while we complete the paperwork. We confirm the booking on WhatsApp, and the property is then reserved for you. The fee is paid in person, and you receive a written receipt. Full refund if the property becomes unavailable before confirmation or if you cancel before confirmation.',
            'How to cancel or request a refund. Message us on WhatsApp at +250 788 211 515 with your name and the property reference. We confirm in writing on WhatsApp. Refunds are paid in person or by mobile money within 5 working days.',
            'These terms cover visit and booking fees only. Any written agreement for a sale, purchase, or rental takes precedence.',
          ]),
        },
      ],
      frLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            "Frais de visite. Les frais de visite couvrent l'organisation et la visite accompagnée d'un bien. Le montant est indiqué sur la page de chaque bien avant que vous nous contactiez. Annulation au moins 24 heures avant la visite : remboursement intégral. Annulation plus tard ou absence sans prévenir : les frais ne sont pas remboursés. Si ZAWADI HOMES annule une visite : remboursement intégral.",
            "Frais de réservation. Les frais de réservation réservent un bien précis pour vous pendant que nous finalisons les démarches. Nous confirmons la réservation sur WhatsApp, et le bien vous est alors réservé. Les frais sont payés en personne, et vous recevez un reçu écrit. Remboursement intégral avant notre confirmation.",
            'Comment annuler ou demander un remboursement. Écrivez-nous sur WhatsApp au +250 788 211 515 avec votre nom et la référence du bien. Nous confirmons par écrit sur WhatsApp. Les remboursements sont versés en personne ou par mobile money dans un délai de 5 jours ouvrables.',
            "Ces conditions ne concernent que les frais de visite et de réservation. Tout accord écrit de vente, d'achat ou de location prévaut.",
          ]),
        },
      ],
    },
    {
      slug: 'privacy',
      frSlug: 'confidentialite',
      enTitle: 'Privacy policy',
      frTitle: 'Politique de confidentialité',
      enLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            "We collect only what we need: your name, phone number, email address, and message when you contact us or subscribe. We also count visits in a way that does not identify you. We don't sell your data, and we don't use advertising or tracking cookies. You can unsubscribe from our emails at any time. To see, correct, or delete your information, write to info@zawa.rw. Visit records are deleted after 12 months, and enquiries after 24 months.",
          ]),
        },
      ],
      frLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            "Nous collectons uniquement le nécessaire : nom, numéro de téléphone, adresse e-mail et message lorsque vous nous contactez ou vous inscrivez. Nous comptons aussi les visites d'une manière qui ne vous identifie pas. Nous ne vendons pas vos données et n'utilisons ni publicité ni cookies de suivi. Vous pouvez vous désabonner de nos e-mails à tout moment. Pour consulter, corriger ou supprimer vos informations, écrivez à info@zawa.rw. Les données de visite sont supprimées après 12 mois, et les demandes après 24 mois.",
          ]),
        },
      ],
    },
    {
      slug: 'terms',
      frSlug: 'conditions',
      enTitle: 'Terms of use',
      frTitle: "Conditions d'utilisation",
      enLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            'By using zawa.rw, you agree to use it lawfully. Property information comes from ZAWADI HOMES and is shown in good faith. Prices, availability, and details can change, so please confirm before you decide. Visit and booking fees are explained on the Visit and booking fees page. Any written agreement for a sale, purchase, or rental takes precedence.',
          ]),
        },
      ],
      frLayout: [
        {
          blockType: 'prose',
          body: makeLexicalParagraphs([
            "En utilisant zawa.rw, vous acceptez de l'utiliser dans le respect de la loi. Les informations sur les biens proviennent de ZAWADI HOMES et sont publiées de bonne foi. Les prix, les disponibilités et les détails peuvent changer : veuillez les confirmer avant de décider. Les frais de visite et de réservation sont expliqués sur la page Frais de visite et de réservation. Tout accord écrit de vente, d'achat ou de location prévaut.",
          ]),
        },
      ],
    },
  ]

  const refreshPages = process.argv.includes('--refresh-pages')
  for (const p of seededPages) {
    const existing = await payload.find({
      collection: 'pages',
      where: { slug: { equals: p.slug } },
      locale: 'en',
      overrideAccess: true,
    })

    let enSavedDoc: any = existing.docs[0]
    let pageId = enSavedDoc?.id
    if (!pageId) {
      enSavedDoc = await payload.create({
        collection: 'pages',
        locale: 'en',
        overrideAccess: true,
        data: {
          title: p.enTitle,
          slug: p.slug,
          _status: 'published',
          layout: p.enLayout as any,
        },
      })
      pageId = enSavedDoc.id
    } else if (refreshPages) {
      enSavedDoc = await payload.update({
        collection: 'pages',
        id: pageId,
        locale: 'en',
        overrideAccess: true,
        data: {
          title: p.enTitle,
          slug: p.slug,
          _status: 'published',
          layout: p.enLayout as any,
        },
      })
    }

    if (!existing.docs[0] || refreshPages) {
      const mergedFrLayout = (p.frLayout as any[]).map((frBlock, i) => {
        const existingBlockId = enSavedDoc?.layout?.[i]?.id
        return existingBlockId ? { ...frBlock, id: existingBlockId } : frBlock
      })

      await payload.update({
        collection: 'pages',
        id: pageId,
        locale: 'fr',
        overrideAccess: true,
        data: {
          title: p.frTitle,
          slug: p.frSlug,
          layout: mergedFrLayout as any,
          _status: 'published',
        },
      })
    }
  }

  // 8. Seed Single Admin User
  const adminEmail = process.env.INITIAL_ADMIN_EMAIL || 'admin@zawa.rw'
  const adminPassword = process.env.INITIAL_ADMIN_PASSWORD || 'zawa@2026'
  const existingUser = await payload.find({
    collection: 'users',
    where: { email: { equals: adminEmail } },
    overrideAccess: true,
  })

  if (existingUser.totalDocs === 0) {
    await payload.create({
      collection: 'users',
      overrideAccess: true,
      context: { forcePasswordReset: true },
      data: {
        name: 'Michelle Samatha',
        email: adminEmail,
        password: adminPassword,
        mustChangePassword: false,
      },
    })
    console.log(`Created initial admin user: ${adminEmail}`)
  }

  console.log('--- ZAWADI HOMES Seed Completed Successfully ---')
  process.exit(0)
}

seed().catch((err) => {
  console.error(err)
  process.exit(1)
})
