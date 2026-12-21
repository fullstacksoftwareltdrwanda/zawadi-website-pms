import 'dotenv/config'
import fs from 'node:fs'
import path from 'node:path'
import { getPayload, type Payload } from 'payload'
import config from '../src/payload.config'

const SAMPLE_MEDIA_ROOT = path.resolve(process.cwd(), 'brand/sample-media')

async function ensureSector(payload: Payload, districtSlug: string, sectorName: string, sectorSlug: string) {
  const distRes = await payload.find({
    collection: 'locations',
    where: { and: [{ slug: { equals: districtSlug } }, { level: { equals: 'district' } }] },
    limit: 1,
    overrideAccess: true,
  })
  const district = distRes.docs[0]
  if (!district) {
    throw new Error(`District "${districtSlug}" not found. Run pnpm seed first.`)
  }

  const secRes = await payload.find({
    collection: 'locations',
    where: { and: [{ slug: { equals: sectorSlug } }, { level: { equals: 'sector' } }] },
    limit: 1,
    overrideAccess: true,
  })
  if (secRes.docs[0]) {
    return { districtId: district.id, sectorId: secRes.docs[0].id }
  }

  const created = await payload.create({
    collection: 'locations',
    overrideAccess: true,
    data: {
      name: sectorName,
      slug: sectorSlug,
      level: 'sector',
      parent: district.id,
    },
  })
  return { districtId: district.id, sectorId: created.id }
}

async function ensureFeature(
  payload: Payload,
  slug: string,
  enName: string,
  frName: string,
  icon: string,
  sort: number
) {
  const found = await payload.find({
    collection: 'features',
    where: { slug: { equals: slug } },
    limit: 1,
    overrideAccess: true,
  })
  if (found.docs[0]) return found.docs[0].id

  const created = await payload.create({
    collection: 'features',
    locale: 'en',
    overrideAccess: true,
    data: {
      name: enName,
      slug,
      kind: 'feature',
      icon: icon as any,
      sort,
    },
  })
  await payload.update({
    collection: 'features',
    id: created.id,
    locale: 'fr',
    overrideAccess: true,
    data: { name: frName },
  })
  return created.id
}

async function ensureMedia(
  payload: Payload,
  relPath: string,
  usage: 'property' | 'development',
  enAlt: string,
  frAlt: string
) {
  const existing = await payload.find({
    collection: 'media',
    where: {
      and: [{ usage: { equals: usage } }, { alt: { equals: enAlt } }],
    },
    locale: 'en',
    limit: 1,
    overrideAccess: true,
  })

  if (existing.docs[0] && existing.docs[0].processingStatus === 'ready') {
    return existing.docs[0].id
  }

  const absPath = path.resolve(SAMPLE_MEDIA_ROOT, relPath)
  if (!fs.existsSync(absPath)) {
    throw new Error(`Missing staged media file: ${absPath}`)
  }

  const buffer = fs.readFileSync(absPath)
  const doc = await payload.create({
    collection: 'media',
    locale: 'en',
    overrideAccess: true,
    data: {
      alt: enAlt,
      usage,
    },
    file: {
      data: buffer,
      mimetype: 'image/jpeg',
      name: path.basename(absPath),
      size: buffer.length,
    },
  })

  await payload.update({
    collection: 'media',
    id: doc.id,
    locale: 'fr',
    overrideAccess: true,
    context: { skipMediaHook: true },
    data: { alt: frAlt },
  })

  return doc.id
}

async function upsertDevelopment(
  payload: Payload,
  spec: {
    slug: string
    enName: string
    frName: string
    enDescription: string
    frDescription: string
    districtId: number | string
    sectorId?: number | string
    coverId: number | string
    progressStage: 'planning' | 'foundation' | 'structure' | 'roofing' | 'finishing' | 'completed'
    progressPercent: number
    expectedCompletion: string
    updates: Array<{
      date: string
      enTitle: string
      frTitle: string
      enBody: string
      frBody: string
      photoIds: Array<number | string>
    }>
  }
) {
  const existing = await payload.find({
    collection: 'developments',
    where: { slug: { equals: spec.slug } },
    limit: 1,
    overrideAccess: true,
  })

  const enUpdates = spec.updates.map((u) => ({
    date: u.date,
    title: u.enTitle,
    body: u.enBody,
    photos: u.photoIds.map((pid) => ({ photo: pid })),
  }))

  let saved: any
  if (existing.docs[0]) {
    saved = await payload.update({
      collection: 'developments',
      id: existing.docs[0].id,
      locale: 'en',
      overrideAccess: true,
      data: {
        name: spec.enName,
        description: spec.enDescription,
        district: spec.districtId as any,
        sector: (spec.sectorId ?? null) as any,
        cover: spec.coverId as any,
        progressStage: spec.progressStage,
        progressPercent: spec.progressPercent,
        expectedCompletion: spec.expectedCompletion,
        published: true,
        updates: enUpdates as any,
      },
    })
  } else {
    saved = await payload.create({
      collection: 'developments',
      locale: 'en',
      overrideAccess: true,
      data: {
        slug: spec.slug,
        name: spec.enName,
        description: spec.enDescription,
        district: spec.districtId as any,
        sector: (spec.sectorId ?? null) as any,
        cover: spec.coverId as any,
        progressStage: spec.progressStage,
        progressPercent: spec.progressPercent,
        expectedCompletion: spec.expectedCompletion,
        published: true,
        updates: enUpdates as any,
      },
    })
  }

  const frUpdates = (saved.updates || []).map((row: any, idx: number) => ({
    id: row.id,
    date: spec.updates[idx].date,
    title: spec.updates[idx].frTitle,
    body: spec.updates[idx].frBody,
    photos: (row.photos || []).map((p: any, pIdx: number) => ({
      id: p.id,
      photo: spec.updates[idx].photoIds[pIdx],
    })),
  }))

  await payload.update({
    collection: 'developments',
    id: saved.id,
    locale: 'fr',
    overrideAccess: true,
    data: {
      name: spec.frName,
      description: spec.frDescription,
      updates: frUpdates as any,
    },
  })

  return saved.id
}

async function upsertProperty(
  payload: Payload,
  spec: {
    slug: string
    enTitle: string
    frTitle: string
    listingCategory: 'sale' | 'rent'
    propertyType: 'house' | 'apartment' | 'studio' | 'office' | 'commercial' | 'land'
    status: 'available' | 'reserved' | 'under_construction' | 'occupied' | 'sold' | 'inactive'
    price: number
    currency: 'RWF' | 'USD'
    pricePeriod: 'total' | 'monthly' | 'yearly'
    bedrooms?: number
    bathrooms?: number
    plotSizeSqm?: number
    districtId: number | string
    sectorId?: number | string
    developmentId?: number | string
    featureIds: Array<number | string>
    galleryIds: Array<number | string>
    enDescription: string
    frDescription: string
    featured: boolean
    latitude?: number
    longitude?: number
  }
) {
  const existing = await payload.find({
    collection: 'properties',
    where: { slug: { equals: spec.slug } },
    limit: 1,
    overrideAccess: true,
  })

  const galleryRows = spec.galleryIds.map((pid) => ({ photo: pid }))

  const payloadData: any = {
    slug: spec.slug,
    title: spec.enTitle,
    listingCategory: spec.listingCategory,
    propertyType: spec.propertyType,
    status: spec.status,
    price: spec.price,
    currency: spec.currency,
    pricePeriod: spec.pricePeriod,
    bedrooms: spec.bedrooms ?? null,
    bathrooms: spec.bathrooms ?? null,
    plotSizeSqm: spec.plotSizeSqm ?? null,
    district: spec.districtId,
    sector: spec.sectorId ?? null,
    development: spec.developmentId ?? null,
    features: spec.featureIds,
    gallery: galleryRows,
    description: spec.enDescription,
    featured: spec.featured,
    published: true,
    visitFee: 0,
    bookingFee: 0,
    feeCurrency: 'RWF',
    latitude: spec.latitude ?? null,
    longitude: spec.longitude ?? null,
  }

  let saved: any
  if (existing.docs[0]) {
    saved = await payload.update({
      collection: 'properties',
      id: existing.docs[0].id,
      locale: 'en',
      overrideAccess: true,
      data: payloadData,
    })
  } else {
    saved = await payload.create({
      collection: 'properties',
      locale: 'en',
      overrideAccess: true,
      data: payloadData,
    })
  }

  await payload.update({
    collection: 'properties',
    id: saved.id,
    locale: 'fr',
    overrideAccess: true,
    data: {
      title: spec.frTitle,
      description: spec.frDescription,
    },
  })

  return saved
}

async function seedPortfolio() {
  const payload = await getPayload({ config })
  console.log('--- Seeding ZAWADI HOMES Sample Portfolio & GASH Apartment ---')

  // 1. Ensure Gasabo district + Kinyinya sector
  const { districtId: gasaboId, sectorId: kinyinyaId } = await ensureSector(
    payload,
    'gasabo',
    'Kinyinya',
    'kinyinya'
  )

  // 2. Ensure core + banner-specific features
  const featureDefs: Array<[string, string, string, string, number]> = [
    ['parking', 'Parking', 'Parking', 'parking-circle', 1],
    ['water-supply', 'Water supply', 'Approvisionnement en eau', 'droplet', 2],
    ['electricity', 'Electricity', 'Électricité', 'zap', 3],
    ['security', 'Security', 'Sécurité', 'shield-check', 4],
    ['garden', 'Garden', 'Jardin', 'trees', 5],
    ['internet-ready', 'Internet ready', 'Prêt pour internet', 'wifi', 6],
    ['balcony', 'Covered terrace / Balcony', 'Terrasse couverte / Balcon', 'fence', 7],
    ['furnished', 'Furnished throughout', 'Entièrement meublé', 'armchair', 10],
    ['gated', 'Large gated compound', 'Propriété clôturée avec portail', 'lock', 11],
    ['family-room', 'Downstairs sitting & upstairs family room', 'Salon au RDC et salle familiale à l’étage', 'armchair', 13],
    ['outdoor-scullery', 'Fitted kitchen with outdoor scullery', 'Cuisine équipée avec arrière-cuisine extérieure', 'droplet', 14],
    ['service-quarters', 'Guard house & service quarters', 'Guérite et dépendances de service', 'lock', 15],
    ['alarm-system', 'Motion sensor security alarm', 'Alarme de sécurité à détecteur de mouvement', 'shield-check', 16],
  ]

  const featIds: Record<string, number | string> = {}
  for (const [slug, en, fr, icon, sort] of featureDefs) {
    featIds[slug] = await ensureFeature(payload, slug, en, fr, icon, sort)
  }

  // 3. Upload Property 1-4 photos into Payload Media (with automatic ZAWADI HOMES watermark & WebP/AVIF derivatives)
  const p1Banner = await ensureMedia(
    payload,
    'uploads/01-kinyinya-villa-banner.jpg',
    'property',
    'Modern 5-bedroom villa in Kinyinya banner overview',
    'Bannière descriptive villa moderne 5 chambres à Kinyinya'
  )

  const p2Slide1 = await ensureMedia(
    payload,
    'uploads/02-kinyinya-barn-door-suite.jpg',
    'property',
    'Interior hallway with sliding barn door to walk-in stone shower',
    'Couloir intérieur avec porte coulissante menant à la douche en pierre'
  )
  const p2Slide2 = await ensureMedia(
    payload,
    'uploads/03-kinyinya-bright-lounge.jpg',
    'property',
    'Spacious lounge with wood-tone tile floors and tailored drapery',
    'Séjour spacieux avec carrelage effet bois et rideaux sur mesure'
  )
  const p2Slide3 = await ensureMedia(
    payload,
    'uploads/04-kinyinya-window-nook-bedroom.jpg',
    'property',
    'Furnished bedroom suite with built-in cushioned window seat and wardrobe',
    'Chambre meublée avec banquette intégrée sous fenêtre et armoire'
  )

  const p3Slide1 = await ensureMedia(
    payload,
    'uploads/05-kinyinya-designer-kitchen.jpg',
    'property',
    'Modern matte-grey kitchen with island table and patterned backsplash',
    'Cuisine moderne gris mat avec îlot central et crédence géométrique'
  )
  const p3Slide2 = await ensureMedia(
    payload,
    'uploads/06-kinyinya-manicured-garden.jpg',
    'property',
    'Spacious green lawn garden framed by brick perimeter wall and palms',
    'Grand jardin gazonné entouré de murs en brique et palmiers'
  )
  const p3Slide3 = await ensureMedia(
    payload,
    'uploads/07-kinyinya-marble-shower-bath.jpg',
    'property',
    'Contemporary bathroom with marble-vein tilework and glass rain shower',
    'Salle de bain contemporaine avec carrelage marbré et douche vitrée'
  )

  const p4Slide1 = await ensureMedia(
    payload,
    'uploads/10-estate-courtyard-exterior.jpg',
    'property',
    'Gated two-storey Kigali residence with interlocking paved driveway',
    'Résidence clôturée à deux étages à Kigali avec allée pavée'
  )
  const p4Slide2 = await ensureMedia(
    payload,
    'uploads/11-estate-illuminated-niche-lounge.jpg',
    'property',
    'Illuminated living room with recessed display niches and coffered ceiling',
    'Salon lumineux avec niches d’exposition éclairées et plafond à caissons'
  )
  const p4Slide3 = await ensureMedia(
    payload,
    'uploads/08-estate-3d-floorplan-skyline.jpg',
    'property',
    '3D architectural floor plan showing lounges, suites, and wrap terrace',
    'Plan architectural 3D montrant salons, suites et terrasse panoramique'
  )
  const p4Slide4 = await ensureMedia(
    payload,
    'uploads/09-estate-3d-floorplan-isometric.jpg',
    'property',
    'Isometric 3D interior cutaway layout across bedrooms and dining spaces',
    'Vue isométrique 3D des chambres, de la cuisine et des espaces de vie'
  )

  // 4. Upload GASH Apartment renders (Development media + Property gallery media)
  const gashExteriorDev = await ensureMedia(
    payload,
    'gash-apartment/gash-exterior-facade.jpg',
    'development',
    'GASH Apartment contemporary multi-storey exterior facade',
    'Façade extérieure contemporaine de GASH Apartment'
  )
  const gashFloorPlanDev = await ensureMedia(
    payload,
    'gash-apartment/gash-rendered-floor-plan.jpg',
    'development',
    'GASH Apartment interior design rendered typical floor plan',
    'Plan d’étage type rendu de GASH Apartment'
  )
  const gashUnit1LivingDev = await ensureMedia(
    payload,
    'gash-apartment/unit1-living-room-wide.jpg',
    'development',
    'GASH Apartment Unit 1 living room interior design (22 sqm)',
    'Salon design intérieur Unité 1 GASH Apartment (22 m²)'
  )
  const gashUnit1KitchenDev = await ensureMedia(
    payload,
    'gash-apartment/unit1-kitchen-island-3seats.jpg',
    'development',
    'GASH Apartment Unit 1 dining kitchen and 3-seat island (18 sqm)',
    'Cuisine et îlot 3 places Unité 1 GASH Apartment (18 m²)'
  )
  const gashUnit1MasterDev = await ensureMedia(
    payload,
    'gash-apartment/unit1-master-bed-fluted-wall.jpg',
    'development',
    'GASH Apartment Unit 1 master suite with fluted accent wall panels (21 sqm)',
    'Suite parentale Unité 1 GASH Apartment avec panneaux cannelés (21 m²)'
  )
  const gashUnit1BathDev = await ensureMedia(
    payload,
    'gash-apartment/unit1-master-bathroom-vanity.jpg',
    'development',
    'GASH Apartment Unit 1 master bathroom backlit mirror vanity',
    'Salle de bain principale Unité 1 GASH Apartment'
  )
  const gashUnit2LivingDev = await ensureMedia(
    payload,
    'gash-apartment/unit2-living-tv-study-wall.jpg',
    'development',
    'GASH Apartment Unit 2 living lounge with TV and study wall (27 sqm)',
    'Salon Unité 2 GASH Apartment avec espace bureau et meuble TV (27 m²)'
  )
  const gashUnit2KitchenDev = await ensureMedia(
    payload,
    'gash-apartment/unit2-kitchen-island-seating.jpg',
    'development',
    'GASH Apartment Unit 2 open kitchen and 2-seat island',
    'Cuisine ouverte Unité 2 GASH Apartment avec îlot 2 places'
  )
  const gashUnit2Bed1Dev = await ensureMedia(
    payload,
    'gash-apartment/unit2-bedroom-1-ensuite.jpg',
    'development',
    'GASH Apartment Unit 2 first self-contained bedroom (13.5 sqm)',
    'Première chambre autonome Unité 2 GASH Apartment (13,5 m²)'
  )
  const gashUnit2Bed2Dev = await ensureMedia(
    payload,
    'gash-apartment/unit2-bedroom-2-fluted-panels.jpg',
    'development',
    'GASH Apartment Unit 2 second bedroom with fluted accent panels (14 sqm)',
    'Deuxième chambre Unité 2 GASH Apartment (14 m²)'
  )

  // Upload GASH Unit property photos (usage='property' so admin property filter matches cleanly)
  const gashExteriorProp = await ensureMedia(
    payload,
    'gash-apartment/gash-exterior-facade.jpg',
    'property',
    'GASH Apartment exterior architectural facade rendering',
    'Façade extérieure GASH Apartment'
  )
  const gashFloorPlanProp = await ensureMedia(
    payload,
    'gash-apartment/gash-rendered-floor-plan.jpg',
    'property',
    'GASH Apartment typical floor plan layout for Unit 1 & Unit 2',
    'Plan d’étage type GASH Apartment Unités 1 et 2'
  )

  const u1Img1 = await ensureMedia(payload, 'gash-apartment/unit1-living-room-wide.jpg', 'property', 'GASH Unit 1 150 sqm living lounge with 6-seat sofa', 'Unité 1 GASH 150 m² salon 6 places')
  const u1Img2 = await ensureMedia(payload, 'gash-apartment/unit1-living-sofa-corner.jpg', 'property', 'GASH Unit 1 corner sofa and scenic gallery wall', 'Unité 1 GASH canapé d’angle et mur décoratif')
  const u1Img3 = await ensureMedia(payload, 'gash-apartment/unit1-living-tv-wall.jpg', 'property', 'GASH Unit 1 floating cabinetry TV feature wall', 'Unité 1 GASH mur TV avec rangements suspendus')
  const u1Img4 = await ensureMedia(payload, 'gash-apartment/unit1-dining-and-cabinetry.jpg', 'property', 'GASH Unit 1 6-seat dining room with glass display cabinets', 'Unité 1 GASH salle à manger 6 places et vitrines')
  const u1Img5 = await ensureMedia(payload, 'gash-apartment/unit1-kitchen-island-3seats.jpg', 'property', 'GASH Unit 1 modern kitchen and 3-seat island counter', 'Unité 1 GASH cuisine moderne et îlot 3 places')
  const u1Img6 = await ensureMedia(payload, 'gash-apartment/unit1-bedroom-1-ensuite.jpg', 'property', 'GASH Unit 1 first self-contained queen bedroom (13 sqm)', 'Unité 1 GASH première suite avec salle d’eau (13 m²)')
  const u1Img7 = await ensureMedia(payload, 'gash-apartment/unit1-bedroom-2-ensuite.jpg', 'property', 'GASH Unit 1 second self-contained bedroom (17 sqm)', 'Unité 1 GASH deuxième suite (17 m²)')
  const u1Img8 = await ensureMedia(payload, 'gash-apartment/unit1-master-bedroom-wardrobe.jpg', 'property', 'GASH Unit 1 master suite full-height wardrobe wall', 'Unité 1 GASH dressing toute hauteur suite parentale')
  const u1Img9 = await ensureMedia(payload, 'gash-apartment/unit1-master-tv-and-terrace.jpg', 'property', 'GASH Unit 1 master TV wall and private balcony glazing', 'Unité 1 GASH mur TV et accès balcon suite parentale')
  const u1Img10 = await ensureMedia(payload, 'gash-apartment/unit1-master-bed-fluted-wall.jpg', 'property', 'GASH Unit 1 king-sized bed with brown fluted accent panels', 'Unité 1 GASH lit king size et panneaux cannelés')
  const u1Img11 = await ensureMedia(payload, 'gash-apartment/unit1-master-bathroom-shower.jpg', 'property', 'GASH Unit 1 master glass walk-in rain shower', 'Unité 1 GASH douche à l’italienne suite parentale')
  const u1Img12 = await ensureMedia(payload, 'gash-apartment/unit1-master-bathroom-vanity.jpg', 'property', 'GASH Unit 1 master bathroom illuminated mirror vanity', 'Unité 1 GASH vasque et miroir éclairé')

  const u2Img1 = await ensureMedia(payload, 'gash-apartment/unit2-living-tv-study-wall.jpg', 'property', 'GASH Unit 2 100 sqm living lounge with TV and study nook', 'Unité 2 GASH 100 m² salon avec espace bureau')
  const u2Img2 = await ensureMedia(payload, 'gash-apartment/unit2-kitchen-island-seating.jpg', 'property', 'GASH Unit 2 kitchen and 2-seat fluted island table', 'Unité 2 GASH cuisine et îlot 2 places')
  const u2Img3 = await ensureMedia(payload, 'gash-apartment/unit2-open-plan-perspective.jpg', 'property', 'GASH Unit 2 open-plan living and dining perspective (27 sqm)', 'Unité 2 GASH vue ouverte séjour et cuisine (27 m²)')
  const u2Img4 = await ensureMedia(payload, 'gash-apartment/unit2-sofa-lounge-view.jpg', 'property', 'GASH Unit 2 3-seater lounge overlooking cabinetry and terrace', 'Unité 2 GASH coin salon 3 places lumineux')
  const u2Img5 = await ensureMedia(payload, 'gash-apartment/unit2-bedroom-1-ensuite.jpg', 'property', 'GASH Unit 2 first self-contained queen bedroom (13.5 sqm)', 'Unité 2 GASH première chambre autonome (13,5 m²)')
  const u2Img6 = await ensureMedia(payload, 'gash-apartment/unit2-bathroom-1.jpg', 'property', 'GASH Unit 2 en-suite bathroom with glass shower', 'Unité 2 GASH salle d’eau privative vitrée')
  const u2Img7 = await ensureMedia(payload, 'gash-apartment/unit2-bedroom-2-fluted-panels.jpg', 'property', 'GASH Unit 2 second bedroom with fluted accent panel wall (14 sqm)', 'Unité 2 GASH deuxième chambre panneaux cannelés (14 m²)')
  const u2Img8 = await ensureMedia(payload, 'gash-apartment/unit2-shared-bathroom.jpg', 'property', 'GASH Unit 2 shared designer bathroom with backlit round mirror', 'Unité 2 GASH salle de bain contemporaine')

  // 5. Create / Update Development in Progress: GASH Apartment
  const gashDevId = await upsertDevelopment(payload, {
    slug: 'gash-apartment',
    enName: 'GASH Apartment Residences',
    frName: 'Résidence GASH Apartment',
    districtId: gasaboId,
    coverId: gashExteriorDev,
    progressStage: 'finishing',
    progressPercent: 72,
    expectedCompletion: '2027-06-30T00:00:00.000Z',
    enDescription:
      'Contemporary five-storey residential apartment development in Kigali offering two curated floor-plan configurations per typical floor:\n\n' +
      '• Unit 1 — 3 Bedrooms & 3 Bathrooms · 150 sqm · 210,000,000 RWF\n' +
      '  Living room (22 sqm), dining room & island kitchen (18 sqm), 1st self-contained bedroom (13 sqm), 2nd self-contained bedroom (17 sqm), and master bedroom suite with wardrobe, TV wall & spa bathroom (21 sqm).\n\n' +
      '• Unit 2 — 2 Bedrooms & 2 Bathrooms · 100 sqm · 140,000,000 RWF\n' +
      '  Open-plan living lounge, kitchen & 2-seat island with TV/study wall (27 sqm), 1st self-contained bedroom (13.5 sqm), and 2nd bedroom with shared bathroom & fluted accent panels (14 sqm).\n\n' +
      'All units feature custom gray & brown fluted wall panelling, concealed cove LED ceilings, self-contained bedrooms, private planted balconies, and gated on-site parking.',
    frDescription:
      'Programme résidentiel contemporain de cinq niveaux à Kigali proposant deux configurations par étage type :\n\n' +
      '• Unité 1 — 3 Chambres & 3 Salles de bain · 150 m² · 210 000 000 RWF\n' +
      '  Séjour (22 m²), salle à manger & cuisine avec îlot 3 places (18 m²), 1re chambre autonome (13 m²), 2e chambre autonome (17 m²) et suite parentale avec dressing et salle de bain (21 m²).\n\n' +
      '• Unité 2 — 2 Chambres & 2 Salles de bain · 100 m² · 140 000 000 RWF\n' +
      '  Séjour ouvert, cuisine avec îlot 2 places et coin bureau intégré (27 m²), 1re chambre autonome (13,5 m²) et 2e chambre avec salle de bain (14 m²).',
    updates: [
      {
        date: '2026-12-01T00:00:00.000Z',
        enTitle: 'Unit 1 Interior Package Finalized — 3 Beds & 3 Baths (150 sqm · 210M RWF)',
        frTitle: 'Design intérieur Unité 1 finalisé — 3 Ch. & 3 SDB (150 m² · 210M RWF)',
        enBody:
          'Completed full 3D interior design specifications for the 150 sqm Unit 1 residence: 22 sqm living room with 6-seater sofa and floating TV wall, 18 sqm dining & 3-seat island kitchen, two self-contained queen suites (13 sqm & 17 sqm), and a 21 sqm master suite with walk-in wardrobe and backlit bathroom vanity.',
        frBody:
          'Finalisation complète des spécifications de design intérieur de l’Unité 1 (150 m²) : séjour de 22 m², cuisine-îlot et salle à manger de 18 m², deux suites de 13 m² et 17 m², et suite parentale de 21 m² avec dressing.',
        photoIds: [gashUnit1LivingDev, gashUnit1KitchenDev, gashUnit1MasterDev, gashUnit1BathDev],
      },
      {
        date: '2026-11-18T00:00:00.000Z',
        enTitle: 'Unit 2 Interior Package Finalized — 2 Beds & 2 Baths (100 sqm · 140M RWF)',
        frTitle: 'Design intérieur Unité 2 finalisé — 2 Ch. & 2 SDB (100 m² · 140M RWF)',
        enBody:
          'Finalized interior elevations and joinery specs for the 100 sqm Unit 2 apartment: 27 sqm combined living lounge, island kitchen with 2 seats and study desk TV wall, 13.5 sqm self-contained queen bedroom, and 14 sqm second bedroom featuring warm brown fluted & gray headboard panels.',
        frBody:
          'Validation du design intérieur de l’Unité 2 (100 m²) : séjour ouvert avec cuisine-îlot et espace bureau (27 m²), chambre autonome de 13,5 m² et deuxième chambre de 14 m² avec panneaux muraux cannelés.',
        photoIds: [gashUnit2LivingDev, gashUnit2KitchenDev, gashUnit2Bed1Dev, gashUnit2Bed2Dev],
      },
      {
        date: '2026-10-10T00:00:00.000Z',
        enTitle: 'Typical Floor Rendered Plan & Exterior Architecture',
        frTitle: 'Plan d’étage type rendu et architecture extérieure',
        enBody:
          'Architectural typical-floor plan showing both Unit 1 (150 sqm, 3 Beds) and Unit 2 (100 sqm, 2 Beds) paired with landscaped cantilevered balconies and contemporary stone-and-glass facade.',
        frBody:
          'Plan architectural de l’étage type combinant l’Unité 1 (150 m²) et l’Unité 2 (100 m²) avec balcons végétalisés et façade contemporaine.',
        photoIds: [gashExteriorDev, gashFloorPlanDev],
      },
    ],
  })

  // 6. Seed Property 1: First Banner Picture (only 1 picture describing everything in the banner)
  await upsertProperty(payload, {
    slug: 'modern-5-bedroom-villa-kinyinya-hill',
    enTitle: 'Modern 5-Bedroom Villa at the Top of the Hill',
    frTitle: 'Villa moderne de 5 chambres au sommet de Kinyinya',
    listingCategory: 'rent',
    propertyType: 'house',
    status: 'available',
    price: 3500,
    currency: 'USD',
    pricePeriod: 'monthly',
    bedrooms: 5,
    bathrooms: 4.5,
    districtId: gasaboId,
    sectorId: kinyinyaId,
    featureIds: [
      featIds.furnished,
      featIds.gated,
      featIds.garden,
      featIds.balcony,
      featIds.parking,
      featIds['family-room'],
      featIds['outdoor-scullery'],
      featIds['service-quarters'],
      featIds['alarm-system'],
      featIds.security,
      featIds['water-supply'],
      featIds.electricity,
      featIds['internet-ready'],
    ],
    galleryIds: [p1Banner],
    featured: true,
    latitude: -1.9082,
    longitude: 30.1045,
    enDescription:
      'For rent in Kinyinya, Kigali — This beautiful home sits at the top of Kinyinya Hill, so the terrace looks straight out over the city with a stunning evening view.\n\n' +
      'Large gated compound 20 minutes from the city centre, with popular restaurants and cafes only 10 minutes away. A few minutes from the new Kigali International Community School (KICS) campus, and 15 minutes from Green Hills Academy, Discovery International School and Acorns International School.\n\n' +
      'What comes with it:\n' +
      '• Three en-suite bedrooms, plus a shared suite (5 bedrooms · 4.5 bathrooms)\n' +
      '• Well-lit spacious garden\n' +
      '• Covered terrace with city view\n' +
      '• Ample parking inside the gate\n' +
      '• Modern fitted kitchen with an outdoor scullery\n' +
      '• Sitting room downstairs and family room upstairs\n' +
      '• Powder room for guests\n' +
      '• Guard house and service quarters\n' +
      '• Basketball hoop\n' +
      '• Furnished throughout\n' +
      '• Motion sensor security alarm system',
    frDescription:
      'À louer à Kinyinya, Kigali — Cette belle villa se situe au sommet de la colline de Kinyinya, offrant depuis sa terrasse couverte une vue panoramique spectaculaire sur la ville en soirée.\n\n' +
      'Grande parcelle clôturée à 20 minutes du centre-ville et 10 minutes des restaurants et cafés. À quelques minutes du nouveau campus KICS et à 15 minutes de Green Hills Academy, Discovery International School et Acorns International School.\n\n' +
      'Inclus :\n' +
      '• Trois chambres avec salle de bain privative plus une suite partagée (5 chambres · 4,5 sdb)\n' +
      '• Grand jardin bien éclairé & panier de basket\n' +
      '• Terrasse couverte avec vue sur la ville\n' +
      '• Grand parking sécurisé à l’intérieur\n' +
      '• Cuisine moderne équipée avec arrière-cuisine extérieure\n' +
      '• Salon au rez-de-chaussée et salle familiale à l’étage\n' +
      '• Toilettes invités, guérite et dépendances\n' +
      '• Entièrement meublée avec système d’alarme à détection de mouvement',
  })

  // 7. Seed Property 2: Next 3 Pictures with photo slides
  await upsertProperty(payload, {
    slug: 'kinyinya-barn-door-suite-residence',
    enTitle: 'Modern 3-Bedroom Residence with Window-Nook Suite in Kinyinya',
    frTitle: 'Résidence moderne de 3 chambres avec banquette à Kinyinya',
    listingCategory: 'rent',
    propertyType: 'house',
    status: 'available',
    price: 1800,
    currency: 'USD',
    pricePeriod: 'monthly',
    bedrooms: 3,
    bathrooms: 2.5,
    districtId: gasaboId,
    sectorId: kinyinyaId,
    featureIds: [
      featIds.furnished,
      featIds.parking,
      featIds.security,
      featIds['water-supply'],
      featIds.electricity,
      featIds['internet-ready'],
      featIds.gated,
    ],
    galleryIds: [p2Slide1, p2Slide2, p2Slide3],
    featured: true,
    latitude: -1.9114,
    longitude: 30.1072,
    enDescription:
      'Warm contemporary interiors in a peaceful Kinyinya neighbourhood, showcasing wood-tone tiled floors, crown mouldings, and recessed ceiling lighting.\n\n' +
      'Highlights across the three curated spaces include a sliding white barn door leading into a natural stone rain-shower bathroom, a bright lounge wrapped in full-height drapery, and a serene furnished bedroom featuring a wooden four-poster bed, built-in cushioned bay-window seat, and full wardrobe.',
    frDescription:
      'Intérieurs contemporains chaleureux dans un quartier calme de Kinyinya avec carrelage effet bois, moulures et éclairage encastré.\n\n' +
      'Comprend une porte coulissante donnant sur une salle d’eau en pierre avec douche à l’italienne, un salon lumineux avec grands rideaux, et une chambre meublée avec lit en bois massif, banquette intégrée et grand placard.',
  })

  // 8. Seed Property 3: Next 3 Pictures with photo slides
  await upsertProperty(payload, {
    slug: 'kinyinya-chef-kitchen-garden-home',
    enTitle: 'Contemporary Garden Home with Island Kitchen in Kinyinya',
    frTitle: 'Maison contemporaine avec jardin et cuisine îlot à Kinyinya',
    listingCategory: 'sale',
    propertyType: 'house',
    status: 'available',
    price: 275000000,
    currency: 'RWF',
    pricePeriod: 'total',
    bedrooms: 4,
    bathrooms: 3.5,
    districtId: gasaboId,
    sectorId: kinyinyaId,
    featureIds: [
      featIds.garden,
      featIds.gated,
      featIds.parking,
      featIds.security,
      featIds['water-supply'],
      featIds.electricity,
      featIds['internet-ready'],
    ],
    galleryIds: [p3Slide1, p3Slide2, p3Slide3],
    featured: true,
    latitude: -1.9098,
    longitude: 30.1021,
    enDescription:
      'Bright family residence designed around indoor-outdoor living in Gasabo.\n\n' +
      'Features a custom matte-grey kitchen with double-door refrigerator space, gas oven, patterned geometric backsplash, pendant lighting and glass-front center island; a private manicured lawn garden bordered by tropical palms, brick perimeter walls and hill views; and marble-and-slate tiled walk-in rain showers with floating vanities.',
    frDescription:
      'Résidence familiale lumineuse pensée pour la vie intérieure et extérieure à Gasabo.\n\n' +
      'Dotée d’une cuisine gris mat sur mesure avec îlot vitré et luminaires suspendus, d’un grand jardin paysager clôturé en briques avec palmiers et vue sur les collines, ainsi que de salles de bain contemporaines en marbre et ardoise.',
  })

  // 9. Seed Property 4: The Ending 4 Pictures (Courtyard Exterior + Illuminated Lounge + 2 3D Floor Plans)
  await upsertProperty(payload, {
    slug: 'signature-kigali-estate-3d-concept',
    enTitle: 'Signature Gated Residence with Illuminated Lounge & 3D Floor Plans',
    frTitle: 'Propriété signature clôturée avec salon éclairé et plans 3D',
    listingCategory: 'sale',
    propertyType: 'house',
    status: 'available',
    price: 360000000,
    currency: 'RWF',
    pricePeriod: 'total',
    bedrooms: 5,
    bathrooms: 4.5,
    districtId: gasaboId,
    sectorId: kinyinyaId,
    featureIds: [
      featIds.gated,
      featIds.parking,
      featIds.garden,
      featIds.balcony,
      featIds.security,
      featIds.furnished,
      featIds['water-supply'],
      featIds.electricity,
      featIds['internet-ready'],
    ],
    galleryIds: [p4Slide1, p4Slide2, p4Slide3, p4Slide4],
    featured: true,
    latitude: -1.9075,
    longitude: 30.1061,
    enDescription:
      'Architectural two-storey home behind a brick-and-stone compound wall with an expansive interlocked driveway, stone-clad veranda steps, and manicured lawn.\n\n' +
      'Inside, a dramatic sitting lounge showcases coffered ceilings and four backlit vertical display niches. Complete architectural 3D floor-plan renders illustrate the dual living lounges, open kitchen and dining core, private en-suite wings, and wrap-around timber terrace.',
    frDescription:
      'Villa architecturale à deux étages dotée d’une grande cour pavée, d’un perron en pierre naturelle et d’un vaste jardin gazonné.\n\n' +
      'À l’intérieur, un salon raffiné présente un plafond à caissons et quatre niches verticales illuminées, accompagné de plans architecturaux 3D détaillant les chambres, salons et terrasse en bois.',
  })

  // 10. Seed GASH Apartment Unit 1 (3 Beds & 3 Baths, 150 sqm, 210M RWF — Under Construction)
  await upsertProperty(payload, {
    slug: 'gash-apartment-unit-1-3bed-150sqm',
    enTitle: 'GASH Apartment · 3-Bed & 3-Bath Residence (150 sqm)',
    frTitle: 'GASH Apartment · Appartement 3 Ch. & 3 SDB (150 m²)',
    listingCategory: 'sale',
    propertyType: 'apartment',
    status: 'under_construction',
    price: 210000000,
    currency: 'RWF',
    pricePeriod: 'total',
    bedrooms: 3,
    bathrooms: 3,
    plotSizeSqm: 150,
    districtId: gasaboId,
    developmentId: gashDevId,
    featureIds: [
      featIds.balcony,
      featIds.parking,
      featIds.security,
      featIds.gated,
      featIds['internet-ready'],
      featIds['water-supply'],
      featIds.electricity,
    ],
    galleryIds: [
      u1Img1,
      u1Img2,
      u1Img3,
      u1Img4,
      u1Img5,
      u1Img6,
      u1Img7,
      u1Img8,
      u1Img9,
      u1Img10,
      u1Img11,
      u1Img12,
      gashFloorPlanProp,
      gashExteriorProp,
    ],
    featured: true,
    latitude: -1.9365,
    longitude: 30.0885,
    enDescription:
      'Unit 1 inside GASH Apartment — Spacious 150 sqm 3-bedroom, 3-bathroom residence crafted with bespoke interior finishes and currently under construction.\n\n' +
      'Interior Floor Breakdown (from Interior Design Concept):\n' +
      '• Living Room (22 sqm): 6-seater sofa, side table, TV wall with floating cabinets & shelves\n' +
      '• Dining Room & Kitchen (18 sqm): 6-seater dining table, full-height storage cabinets, island table with 3 seats\n' +
      '• 1st Self-Contained Bedroom (13 sqm): Queen bed, nightstands, lamps, gray & brown fluted wall panels, private bathroom\n' +
      '• 2nd Self-Contained Bedroom (17 sqm): Queen bed, nightstands, lamps, gray & brown fluted accent panels, private bathroom\n' +
      '• Master Bedroom & Spa Bath (21 sqm): King bed, walk-in wardrobe, TV wall, fluted paneling, backlit mirror vanity & walk-in shower',
    frDescription:
      'Unité 1 au sein de GASH Apartment — Spacieux appartement de 150 m² comprenant 3 chambres et 3 salles de bain, actuellement en construction.\n\n' +
      'Répartition intérieure :\n' +
      '• Salon (22 m²) : canapé 6 places, mur TV avec rangements suspendus\n' +
      '• Salle à manger & Cuisine (18 m²) : table 6 personnes, armoires hautes, îlot central 3 places\n' +
      '• 1re Chambre autonome (13 m²) & 2e Chambre autonome (17 m²) avec panneaux muraux cannelés et salles d’eau privatives\n' +
      '• Suite parentale & Salle de bain (21 m²) : lit king size, grand dressing, mur TV et douche vitrée',
  })

  // 11. Seed GASH Apartment Unit 2 (2 Beds & 2 Baths, 100 sqm, 140M RWF — Under Construction)
  await upsertProperty(payload, {
    slug: 'gash-apartment-unit-2-2bed-100sqm',
    enTitle: 'GASH Apartment · 2-Bed & 2-Bath Suite (100 sqm)',
    frTitle: 'GASH Apartment · Suite 2 Ch. & 2 SDB (100 m²)',
    listingCategory: 'sale',
    propertyType: 'apartment',
    status: 'under_construction',
    price: 140000000,
    currency: 'RWF',
    pricePeriod: 'total',
    bedrooms: 2,
    bathrooms: 2,
    plotSizeSqm: 100,
    districtId: gasaboId,
    developmentId: gashDevId,
    featureIds: [
      featIds.balcony,
      featIds.parking,
      featIds.security,
      featIds.gated,
      featIds['internet-ready'],
      featIds['water-supply'],
      featIds.electricity,
    ],
    galleryIds: [
      u2Img1,
      u2Img2,
      u2Img3,
      u2Img4,
      u2Img5,
      u2Img6,
      u2Img7,
      u2Img8,
      gashFloorPlanProp,
      gashExteriorProp,
    ],
    featured: true,
    latitude: -1.9367,
    longitude: 30.0887,
    enDescription:
      'Unit 2 inside GASH Apartment — Modern 100 sqm 2-bedroom, 2-bathroom apartment combining intelligent space planning with signature interior design.\n\n' +
      'Interior Floor Breakdown (from Interior Design Concept):\n' +
      '• Living Room, Kitchen & Island (27 sqm): 3-seater sofa, side table, kitchen with fluted 2-seat island table, TV wall with integrated study area and shelves\n' +
      '• 1st Self-Contained Bedroom (13.5 sqm): Queen bed with night tables, lamps, gray headboard wall panels & private bathroom\n' +
      '• 2nd Self-Contained Bedroom + Shared Bathroom (14 sqm): Queen bed with night tables, lamps, gray headboard & brown fluted accent wall panels',
    frDescription:
      'Unité 2 au sein de GASH Apartment — Appartement moderne de 100 m² comprenant 2 chambres et 2 salles de bain avec design intérieur soigné.\n\n' +
      'Répartition intérieure :\n' +
      '• Salon, Cuisine & Îlot (27 m²) : canapé 3 places, îlot 2 places, mur TV avec bureau intégré et étagères\n' +
      '• 1re Chambre autonome (13,5 m²) avec salle d’eau privative et panneaux muraux gris\n' +
      '• 2e Chambre (14 m²) et salle de bain moderne avec panneaux cannelés brun et gris',
  })

  console.log('--- Sample Portfolio & GASH Apartment Seeded Successfully! ---')
  process.exit(0)
}

seedPortfolio().catch((err) => {
  console.error(err)
  process.exit(1)
})
