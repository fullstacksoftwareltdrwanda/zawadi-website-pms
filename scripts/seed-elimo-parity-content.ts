import 'dotenv/config'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'

const FEATURE_SEEDS: Array<{
  slug: string
  en: string
  fr: string
  kind: 'feature' | 'amenity' | 'ideal_for'
  icon: string
  sort: number
}> = [
  // Property features (Elimo-style 2-column checklist)
  { slug: 'ensuite-bedrooms', en: 'En-suite bedrooms', fr: 'Chambres avec salle de bain', kind: 'feature', icon: 'shield-check', sort: 1 },
  { slug: 'spacious-garden', en: 'Spacious garden', fr: 'Jardin spacieux', kind: 'feature', icon: 'trees', sort: 2 },
  { slug: 'covered-terrace', en: 'Covered terrace', fr: 'Terrasse couverte', kind: 'feature', icon: 'fence', sort: 3 },
  { slug: 'ample-parking', en: 'Ample parking', fr: 'Grand parking', kind: 'feature', icon: 'parking-circle', sort: 4 },
  { slug: 'modern-fitted-kitchen', en: 'Modern fitted kitchen', fr: 'Cuisine équipée moderne', kind: 'feature', icon: 'armchair', sort: 5 },
  { slug: 'outdoor-scullery', en: 'Outdoor scullery', fr: 'Arrière-cuisine extérieure', kind: 'feature', icon: 'droplet', sort: 6 },
  { slug: 'family-room', en: 'Upstairs family room', fr: 'Salon familial à l’étage', kind: 'feature', icon: 'armchair', sort: 7 },
  { slug: 'powder-room', en: 'Guest powder room', fr: 'Toilettes invités', kind: 'feature', icon: 'droplet', sort: 8 },
  { slug: 'guard-house', en: 'Guard house & staff quarters', fr: 'Loge gardien et dépendance', kind: 'feature', icon: 'lock', sort: 9 },
  { slug: 'furnished-throughout', en: 'Furnished throughout', fr: 'Entièrement meublé', kind: 'feature', icon: 'armchair', sort: 10 },
  { slug: 'panoramic-view', en: 'Panoramic city view', fr: 'Vue panoramique sur la ville', kind: 'feature', icon: 'sun', sort: 11 },
  { slug: 'tarmac-road', en: 'Tarmac road access', fr: 'Accès route asphaltée', kind: 'feature', icon: 'parking-circle', sort: 12 },

  // Amenities
  { slug: 'motion-sensor-alarm', en: 'Motion sensor alarm', fr: 'Alarme à détection de mouvement', kind: 'amenity', icon: 'shield-check', sort: 1 },
  { slug: 'gated-compound', en: 'Gated compound', fr: 'Enceinte sécurisée', kind: 'amenity', icon: 'lock', sort: 2 },
  { slug: 'water-tank', en: 'Water tank', fr: 'Réservoir d’eau', kind: 'amenity', icon: 'droplet', sort: 3 },
  { slug: 'solar-water-heater', en: 'Solar water heater', fr: 'Chauffe-eau solaire', kind: 'amenity', icon: 'sun', sort: 4 },
  { slug: 'optic-fiber', en: 'Optic fiber ready', fr: 'Fibre optique disponible', kind: 'amenity', icon: 'wifi', sort: 5 },
  { slug: 'backup-power', en: 'Backup power ready', fr: 'Alimentation de secours', kind: 'amenity', icon: 'zap', sort: 6 },
  { slug: 'basketball-hoop', en: 'Basketball hoop', fr: 'Panier de basket', kind: 'amenity', icon: 'trees', sort: 7 },
  { slug: 'well-lit-garden', en: 'Garden lighting', fr: 'Éclairage de jardin', kind: 'amenity', icon: 'zap', sort: 8 },

  // Ideal for
  { slug: 'family-with-children', en: 'Family with children', fr: 'Famille avec enfants', kind: 'ideal_for', icon: 'trees', sort: 1 },
  { slug: 'executives-diplomats', en: 'Executives & diplomats', fr: 'Cadres et diplomates', kind: 'ideal_for', icon: 'shield-check', sort: 2 },
  { slug: 'long-term-investment', en: 'Long-term investment', fr: 'Investissement long terme', kind: 'ideal_for', icon: 'sun', sort: 3 },
  { slug: 'couples', en: 'Couples', fr: 'Couples', kind: 'ideal_for', icon: 'armchair', sort: 4 },
]

const FAQ_SEEDS: Array<{
  category: 'general' | 'buying' | 'selling' | 'renting' | 'developments'
  sort: number
  enQ: string
  enA: string
  frQ: string
  frA: string
}> = [
  {
    category: 'general',
    sort: 1,
    enQ: 'How do I schedule a property visit in Kigali?',
    enA: 'Open any property listing and tap the WhatsApp Visit button. Your message is prefilled with the property reference so our team can confirm a date and time directly.',
    frQ: 'Comment planifier une visite à Kigali ?',
    frA: 'Ouvrez une annonce et appuyez sur le bouton WhatsApp Visite. Votre message inclut automatiquement la référence du bien pour convenir d’un horaire rapidement.',
  },
  {
    category: 'general',
    sort: 2,
    enQ: 'Are prices shown in RWF and USD?',
    enA: 'Yes. Every listing shows its primary price in Rwandan Francs (RWF) or US Dollars (USD) with an automatic conversion calculated from our current exchange rate in Settings.',
    frQ: 'Les prix sont-ils affichés en RWF et en USD ?',
    frA: 'Oui. Chaque annonce indique son prix principal en francs rwandais (RWF) ou en dollars américains (USD) avec une conversion automatique.',
  },
  {
    category: 'general',
    sort: 3,
    enQ: 'Are there visit or booking charges?',
    enA: 'Some properties include a visit or booking charge set per listing. Any applicable charge is displayed clearly on the property page before you reach out on WhatsApp.',
    frQ: 'Y a-t-il des frais de visite ou de réservation ?',
    frA: 'Certains biens prévoient des frais de visite ou de réservation. Tout frais applicable est affiché clairement sur la fiche du bien avant votre prise de contact.',
  },
  {
    category: 'renting',
    sort: 1,
    enQ: 'Can I request a long-term residential rental?',
    enA: 'Yes. Use the For Rent tab on the home page or Properties filter to browse available houses and apartments, then message us on WhatsApp with your preferred move-in date.',
    frQ: 'Proposez-vous des locations longue durée ?',
    frA: 'Oui. Utilisez l’onglet À louer pour consulter les maisons et appartements disponibles puis écrivez-nous sur WhatsApp avec votre date d’entrée souhaitée.',
  },
  {
    category: 'buying',
    sort: 1,
    enQ: 'Do you assist buyers with documentation and verification?',
    enA: 'Yes. Our team guides buyers through viewing, landlord coordination, and transaction steps across Kigali. Contact us at info@zawa.rw or +250 788 211 515 to discuss a property.',
    frQ: 'Accompagnez-vous les acheteurs dans les démarches ?',
    frA: 'Oui. Notre équipe accompagne les acheteurs lors des visites et de la coordination avec les propriétaires à Kigali. Contactez info@zawa.rw ou +250 788 211 515.',
  },
  {
    category: 'selling',
    sort: 1,
    enQ: 'How can I list my property with ZAWADI HOMES?',
    enA: 'Send us the location, price expectation, and photos via WhatsApp (+250 788 211 515) or email info@zawa.rw. We review every property before publishing.',
    frQ: 'Comment confier mon bien à ZAWADI HOMES ?',
    frA: 'Envoyez-nous l’emplacement, le prix souhaité et les photos sur WhatsApp (+250 788 211 515) ou à info@zawa.rw. Chaque bien est vérifié avant publication.',
  },
  {
    category: 'developments',
    sort: 1,
    enQ: 'How do construction progress updates work?',
    enA: 'Each active development page lists dated milestones, completion percentage, expected delivery notes, and unit availability so buyers can follow progress transparently.',
    frQ: 'Comment suivre l’avancement d’un projet ?',
    frA: 'Chaque fiche de développement présente les étapes datées, le pourcentage d’avancement et la disponibilité des unités.',
  },
]

const POST_SEEDS: Array<{
  slug: string
  category: 'news' | 'guides' | 'design' | 'rental'
  enTitle: string
  enExcerpt: string
  enContent: string
  frTitle: string
  frExcerpt: string
  frContent: string
}> = [
  {
    slug: 'kigali-family-rental-checklist',
    category: 'rental',
    enTitle: 'What to check when renting a family home in Kigali',
    enExcerpt: 'A practical checklist covering school commute times, water backup, parking, and security before you sign a lease.',
    enContent:
      'Choosing a family home in Kigali starts with daily commute times. Neighbourhoods such as Kinyinya, Kibagabaga, and Nyarutarama sit within easy reach of international schools, cafés, and central business districts.\n\nBefore committing to a lease, verify water storage capacity, backup power readiness, perimeter lighting, and gate access. Ask whether the property includes staff quarters, outdoor scullery space, or covered terrace areas if you host family regularly.\n\nFinally, review the viewing details and lease terms carefully. Reach out to ZAWADI HOMES on WhatsApp (+250 788 211 515) whenever you want to compare available options in person.',
    frTitle: 'Points essentiels avant de louer une maison familiale à Kigali',
    frExcerpt: 'Liste pratique : trajet vers les écoles, réservoir d’eau, stationnement et sécurité avant de signer un bail.',
    frContent:
      'Le choix d’une maison familiale à Kigali commence par les trajets quotidiens. Des quartiers comme Kinyinya, Kibagabaga et Nyarutarama offrent un accès rapide aux écoles internationales, aux cafés et au centre-ville.\n\nAvant de signer, vérifiez la capacité du réservoir d’eau, l’alimentation de secours, l’éclairage extérieur et la sécurité du portail. Demandez également si la maison dispose d’une dépendance, d’une arrière-cuisine ou d’une terrasse couverte.\n\nContactez ZAWADI HOMES sur WhatsApp (+250 788 211 515) pour organiser une visite et comparer plusieurs options.',
  },
  {
    slug: 'understanding-apartment-sizes-and-value',
    category: 'guides',
    enTitle: 'Comparing 2-bedroom and 3-bedroom apartments in Kigali',
    enExcerpt: 'How floor area, parking, and building location shape everyday comfort for couples, families, and investors.',
    enContent:
      'When evaluating apartments in Kigali, start with usable interior area rather than room count alone. A well-planned 100 m² two-bedroom apartment offers comfortable living for professionals or couples, while a 150 m² three-bedroom layout provides room for growing families or a home office.\n\nCompare natural daylight, storage, kitchen ventilation, and terrace depth alongside monthly service arrangements. Check access roads and proximity to supermarkets, schools, and transit.\n\nBrowse our active listings and developments to compare layouts and pricing in both RWF and USD.',
    frTitle: 'Comparer les appartements de 2 et 3 chambres à Kigali',
    frExcerpt: 'Comment la surface utile, le stationnement et l’emplacement influencent le confort quotidien.',
    frContent:
      'Pour évaluer un appartement à Kigali, examinez d’abord la surface utile. Un appartement de 2 chambres d’environ 100 m² convient parfaitement aux couples ou aux professionnels, tandis qu’un 3 chambres de 150 m² offre davantage d’espace pour une famille ou un bureau à domicile.\n\nComparez la lumière naturelle, les rangements, la ventilation de la cuisine et les accès routiers avant de décider.\n\nConsultez nos annonces et nos projets pour comparer les surfaces et les tarifs en RWF et en USD.',
  },
  {
    slug: 'planning-interiors-for-new-builds',
    category: 'design',
    enTitle: 'Practical interior finishes for Kigali apartments and villas',
    enExcerpt: 'Durable flooring, balanced lighting, and smart storage ideas that age well in bright hillside homes.',
    enContent:
      'Kigali homes benefit from abundant natural light throughout the year. Neutral wall tones paired with durable tile or wood-look flooring keep living spaces cool, bright, and straightforward to maintain.\n\nIn kitchens, patterned backsplashes, deep double sinks, and central islands combine everyday practicality with visual structure. In bathrooms, glass shower enclosures and vanity storage keep compact rooms feeling open.\n\nExplore our active developments to see current layouts and interior finishing updates as projects progress.',
    frTitle: 'Finitions intérieures durables pour appartements et villas à Kigali',
    frExcerpt: 'Sols résistants, éclairage équilibré et rangements malins pour des intérieurs lumineux.',
    frContent:
      'Les habitations à Kigali profitent d’une belle luminosité naturelle toute l’année. Des teintes neutres associées à des sols faciles d’entretien gardent les pièces fraîches et accueillantes.\n\nDans la cuisine, un îlot central, un grand évier et des rangements fermés facilitent le quotidien. Dans la salle de bain, les parois en verre apportent de la clarté.\n\nDécouvrez nos projets en cours pour suivre l’avancement des finitions intérieures.',
  },
]

async function upsertFeature(payload: Payload, seed: (typeof FEATURE_SEEDS)[number]) {
  const existing = await payload.find({
    collection: 'features',
    where: { slug: { equals: seed.slug } },
    limit: 1,
    overrideAccess: true,
  })
  let id: string | number
  if (existing.docs[0]) {
    const updated = await payload.update({
      collection: 'features',
      id: existing.docs[0].id,
      locale: 'en',
      overrideAccess: true,
      data: { name: seed.en, kind: seed.kind, icon: seed.icon as any, sort: seed.sort },
    })
    id = updated.id
  } else {
    const created = await payload.create({
      collection: 'features',
      locale: 'en',
      overrideAccess: true,
      data: {
        slug: seed.slug,
        name: seed.en,
        kind: seed.kind,
        icon: seed.icon as any,
        sort: seed.sort,
      },
    })
    id = created.id
  }
  await payload.update({
    collection: 'features',
    id,
    locale: 'fr',
    overrideAccess: true,
    data: { name: seed.fr },
  })
  return id
}

async function run() {
  const payload = await getPayload({ config })

  // 1. Seed categorized Features / Amenities / Ideal For
  const featureIdMap = new Map<string, string | number>()
  for (const seed of FEATURE_SEEDS) {
    const id = await upsertFeature(payload, seed)
    featureIdMap.set(seed.slug, id)
  }

  // 2. Seed FAQs
  for (const faq of FAQ_SEEDS) {
    const existing = await payload.find({
      collection: 'faqs',
      locale: 'en',
      where: { question: { equals: faq.enQ } },
      limit: 1,
      overrideAccess: true,
    })
    let id: string | number
    if (existing.docs[0]) {
      id = existing.docs[0].id
      await payload.update({
        collection: 'faqs',
        id,
        locale: 'en',
        overrideAccess: true,
        data: { answer: faq.enA, category: faq.category, sort: faq.sort, published: true },
      })
    } else {
      const created = await payload.create({
        collection: 'faqs',
        locale: 'en',
        overrideAccess: true,
        data: {
          question: faq.enQ,
          answer: faq.enA,
          category: faq.category,
          sort: faq.sort,
          published: true,
        },
      })
      id = created.id
    }
    await payload.update({
      collection: 'faqs',
      id,
      locale: 'fr',
      overrideAccess: true,
      data: { question: faq.frQ, answer: faq.frA },
    })
  }

  // 3. Seed Blog posts
  for (const post of POST_SEEDS) {
    const existing = await payload.find({
      collection: 'posts',
      where: { slug: { equals: post.slug } },
      limit: 1,
      overrideAccess: true,
    })
    let id: string | number
    if (existing.docs[0]) {
      id = existing.docs[0].id
      await payload.update({
        collection: 'posts',
        id,
        locale: 'en',
        overrideAccess: true,
        data: {
          title: post.enTitle,
          excerpt: post.enExcerpt,
          content: post.enContent,
          category: post.category,
          authorName: 'ZAWADI HOMES',
          published: true,
        },
      })
    } else {
      const created = await payload.create({
        collection: 'posts',
        locale: 'en',
        overrideAccess: true,
        data: {
          slug: post.slug,
          title: post.enTitle,
          excerpt: post.enExcerpt,
          content: post.enContent,
          category: post.category,
          authorName: 'ZAWADI HOMES',
          published: true,
          publishedAt: new Date().toISOString(),
        },
      })
      id = created.id
    }
    await payload.update({
      collection: 'posts',
      id,
      locale: 'fr',
      overrideAccess: true,
      data: {
        title: post.frTitle,
        excerpt: post.frExcerpt,
        content: post.frContent,
      },
    })
  }

  // 4. Enrich Kinyinya 5-bedroom villa if already in DB with brochure details
  const propsRes = await payload.find({
    collection: 'properties',
    locale: 'en',
    limit: 50,
    depth: 0,
    overrideAccess: true,
  })
  let enrichedVilla = false
  const kinyinyaFeatureIds = [
    'ensuite-bedrooms',
    'spacious-garden',
    'covered-terrace',
    'ample-parking',
    'modern-fitted-kitchen',
    'outdoor-scullery',
    'family-room',
    'powder-room',
    'guard-house',
    'furnished-throughout',
    'panoramic-view',
    'motion-sensor-alarm',
    'gated-compound',
    'basketball-hoop',
    'well-lit-garden',
    'family-with-children',
    'executives-diplomats',
  ]
    .map((slug) => featureIdMap.get(slug))
    .filter((id): id is string | number => id !== undefined)

  for (const prop of propsRes.docs as any[]) {
    const slug = String(prop.slug || '').toLowerCase()
    const ref = String(prop.reference || '').toUpperCase()
    if (slug === 'modern-5-bedroom-villa-kinyinya-hill' || ref === 'ZH-0001') {
      await payload.update({
        collection: 'properties',
        id: prop.id,
        locale: 'en',
        overrideAccess: true,
        data: {
          category: 'residential',
          locationText: 'Kinyinya Hill, Kigali',
          views: 'City hill view',
          furnished: 'fully_furnished',
          proximity:
            '20 min to city centre, 10 min to restaurants and cafés, minutes from KICS campus, 15 min from Green Hills Academy, Discovery International School, and Acorns International School.',
          features: kinyinyaFeatureIds as any,
        },
      })
      enrichedVilla = true
    } else if (slug.startsWith('gash-apartment')) {
      const gashFeatureIds = [
        'ensuite-bedrooms',
        'ample-parking',
        'modern-fitted-kitchen',
        'water-tank',
        'optic-fiber',
        'gated-compound',
        'tarmac-road',
        'couples',
        'long-term-investment',
      ]
        .map((s) => featureIdMap.get(s))
        .filter((id): id is string | number => id !== undefined)
      await payload.update({
        collection: 'properties',
        id: prop.id,
        locale: 'en',
        overrideAccess: true,
        data: {
          category: 'developments',
          locationText: 'Kigali',
          buildSizeSqm: slug.includes('150') ? 150 : 100,
          features: gashFeatureIds as any,
        },
      })
    } else if (!prop.locationText) {
      await payload.update({
        collection: 'properties',
        id: prop.id,
        locale: 'en',
        overrideAccess: true,
        data: {
          category: 'residential',
          locationText: slug.includes('kinyinya') ? 'Kinyinya, Kigali' : 'Kigali',
        },
      })
    }
  }

  const [faqCount, postCount, featCount] = await Promise.all([
    payload.count({ collection: 'faqs', overrideAccess: true }),
    payload.count({ collection: 'posts', overrideAccess: true }),
    payload.count({ collection: 'features', overrideAccess: true }),
  ])

  console.log(
    JSON.stringify({
      ok: true,
      features: featCount.totalDocs,
      faqs: faqCount.totalDocs,
      posts: postCount.totalDocs,
      propertiesFound: propsRes.totalDocs,
      enrichedVilla,
    })
  )
  process.exit(0)
}

run().catch((err) => {
  console.error(err)
  process.exit(1)
})
