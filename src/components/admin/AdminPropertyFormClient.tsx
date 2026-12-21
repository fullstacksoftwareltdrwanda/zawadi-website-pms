'use client'

import React, { useMemo, useState } from 'react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { ArrowLeft, ChevronDown, ChevronRight, Upload, X } from 'lucide-react'
import { toVirtualTourEmbedUrl } from '@/lib/validators'

export interface UploadedPhotoItem {
  id: string
  alt: string
  thumbUrl: string
}

export interface PropertyFormInitialData {
  id: string
  reference: string
  slug: string
  title: string
  titleFr: string
  category: string
  listingCategory: string
  propertyType: string
  status: string
  published: boolean
  featured: boolean
  price: string
  currency: string
  pricePeriod: string
  visitFee: string
  bookingFee: string
  feeCurrency: string
  locationText: string
  district: string
  sector: string
  bedrooms: string
  bathrooms: string
  parkingSpaces: string
  buildSizeSqm: string
  plotSizeSqm: string
  floors: string
  yearBuilt: string
  furnished: string
  views: string
  zoning: string
  proximity: string
  proximityFr: string
  description: string
  descriptionFr: string
  development: string
  agent: string
  owner: string
  features: string[]
  gallery: UploadedPhotoItem[]
  virtualTourUrl: string
  instagramUrl: string
}

interface SelectOption {
  id: string
  name: string
}

interface SectorOption extends SelectOption {
  parentId: string
}

interface FeatureOption extends SelectOption {
  kind: 'feature' | 'amenity' | 'ideal_for'
}

export default function AdminPropertyFormClient({
  initialData,
  districts,
  sectors,
  featureOptions,
  developments,
  agents,
  owners,
}: {
  initialData: PropertyFormInitialData | null
  districts: SelectOption[]
  sectors: SectorOption[]
  featureOptions: FeatureOption[]
  developments: SelectOption[]
  agents: SelectOption[]
  owners: SelectOption[]
}) {
  const router = useRouter()
  const isEdit = Boolean(initialData?.id)

  const [title, setTitle] = useState(initialData?.title || '')
  const [titleFr, setTitleFr] = useState(initialData?.titleFr || '')
  const [category, setCategory] = useState(initialData?.category || 'residential')
  const [listingCategory, setListingCategory] = useState(initialData?.listingCategory || 'sale')
  const [propertyType, setPropertyType] = useState(initialData?.propertyType || 'house')
  const [status, setStatus] = useState(initialData?.status || 'available')
  const [featured, setFeatured] = useState(initialData?.featured || false)
  const [price, setPrice] = useState(initialData?.price || '')
  const [currency, setCurrency] = useState(initialData?.currency || 'RWF')
  const [pricePeriod, setPricePeriod] = useState(initialData?.pricePeriod || 'monthly')
  const [visitFee, setVisitFee] = useState(initialData?.visitFee || '0')
  const [bookingFee, setBookingFee] = useState(initialData?.bookingFee || '0')
  const [feeCurrency, setFeeCurrency] = useState(initialData?.feeCurrency || 'RWF')
  const [locationText, setLocationText] = useState(initialData?.locationText || '')
  const [district, setDistrict] = useState(initialData?.district || '')
  const [sector, setSector] = useState(initialData?.sector || '')
  const [bedrooms, setBedrooms] = useState(initialData?.bedrooms || '')
  const [bathrooms, setBathrooms] = useState(initialData?.bathrooms || '')
  const [parkingSpaces, setParkingSpaces] = useState(initialData?.parkingSpaces || '')
  const [buildSizeSqm, setBuildSizeSqm] = useState(initialData?.buildSizeSqm || '')
  const [plotSizeSqm, setPlotSizeSqm] = useState(initialData?.plotSizeSqm || '')
  const [floors, setFloors] = useState(initialData?.floors || '')
  const [yearBuilt, setYearBuilt] = useState(initialData?.yearBuilt || '')
  const [furnished, setFurnished] = useState(initialData?.furnished || '')
  const [views, setViews] = useState(initialData?.views || '')
  const [zoning, setZoning] = useState(initialData?.zoning || '')
  const [proximity, setProximity] = useState(initialData?.proximity || '')
  const [proximityFr, setProximityFr] = useState(initialData?.proximityFr || '')
  const [description, setDescription] = useState(initialData?.description || '')
  const [descriptionFr, setDescriptionFr] = useState(initialData?.descriptionFr || '')
  const [development, setDevelopment] = useState(initialData?.development || '')
  const [agent, setAgent] = useState(initialData?.agent || '')
  const [owner, setOwner] = useState(initialData?.owner || '')
  const [selectedFeatures, setSelectedFeatures] = useState<string[]>(initialData?.features || [])
  const [gallery, setGallery] = useState<UploadedPhotoItem[]>(initialData?.gallery || [])
  const [virtualTourUrl, setVirtualTourUrl] = useState(initialData?.virtualTourUrl || '')
  const [instagramUrl, setInstagramUrl] = useState(initialData?.instagramUrl || '')

  const [showFrench, setShowFrench] = useState(
    Boolean(initialData?.titleFr || initialData?.descriptionFr || initialData?.proximityFr)
  )
  const [uploadingMain, setUploadingMain] = useState(false)
  const [uploadingGallery, setUploadingGallery] = useState(false)
  const [uploadProgress, setUploadProgress] = useState({ done: 0, total: 0 })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  const availableSectors = useMemo(
    () => (district ? sectors.filter((s) => s.parentId === district) : []),
    [district, sectors]
  )

  const featureGroups = useMemo(
    () => ({
      feature: featureOptions.filter((f) => f.kind === 'feature'),
      amenity: featureOptions.filter((f) => f.kind === 'amenity'),
      ideal_for: featureOptions.filter((f) => f.kind === 'ideal_for'),
    }),
    [featureOptions]
  )

  const embedPreview = useMemo(() => toVirtualTourEmbedUrl(virtualTourUrl), [virtualTourUrl])

  const toggleFeature = (id: string) => {
    setSelectedFeatures((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    )
  }

  const uploadSingle = async (file: File): Promise<UploadedPhotoItem | null> => {
    const fd = new FormData()
    fd.append('files', file)
    fd.append('usage', 'property')
    const res = await fetch('/api/admin/upload', {
      method: 'POST',
      credentials: 'include',
      body: fd,
    })
    const json = await res.json().catch(() => null)
    if (!res.ok || !json?.uploaded?.[0]) {
      throw new Error(json?.error || `Failed to upload ${file.name}`)
    }
    const item = json.uploaded[0]
    return {
      id: String(item.id),
      alt: item.alt || file.name,
      thumbUrl: item.thumbUrl || `/api/private-media/${item.id}`,
    }
  }

  const handleMainImageChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    e.target.value = ''
    if (!file) return
    setError('')
    setUploadingMain(true)
    try {
      const uploaded = await uploadSingle(file)
      if (uploaded) {
        setGallery((prev) => [uploaded, ...prev.slice(prev.length > 0 ? 1 : 0)])
        setNotice('Main photo uploaded and watermarked.')
      }
    } catch (err: any) {
      setError(err?.message || 'Main image upload failed.')
    } finally {
      setUploadingMain(false)
    }
  }

  const handleGalleryChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    e.target.value = ''
    if (files.length === 0) return
    setError('')
    setUploadingGallery(true)
    setUploadProgress({ done: 0, total: files.length })

    const failedNames: string[] = []
    for (let i = 0; i < files.length; i++) {
      try {
        const uploaded = await uploadSingle(files[i])
        if (uploaded) {
          setGallery((prev) => [...prev, uploaded])
        }
      } catch {
        failedNames.push(files[i].name)
      }
      setUploadProgress({ done: i + 1, total: files.length })
    }

    setUploadingGallery(false)
    if (failedNames.length > 0) {
      setError(`Could not upload: ${failedNames.join(', ')}`)
    } else {
      setNotice(`Uploaded ${files.length} photo(s).`)
    }
  }

  const makeMainPhoto = (photoId: string) => {
    setGallery((prev) => {
      const target = prev.find((p) => p.id === photoId)
      if (!target) return prev
      return [target, ...prev.filter((p) => p.id !== photoId)]
    })
  }

  const removePhoto = (photoId: string) => {
    setGallery((prev) => prev.filter((p) => p.id !== photoId))
  }

  const submitForm = async (publish: boolean) => {
    setError('')
    setNotice('')

    if (uploadingMain || uploadingGallery) {
      setError('Wait for photo uploads to finish before saving.')
      return
    }
    if (!title.trim()) {
      setError('Enter a property title.')
      return
    }
    if (publish) {
      if (gallery.length === 0) {
        setError('Upload at least one photo before publishing, or click Save as Draft.')
        return
      }
      if (!price || Number(price) <= 0) {
        setError('Enter a price greater than 0 before publishing, or click Save as Draft.')
        return
      }
      if (!district) {
        setError('Choose a district before publishing, or click Save as Draft.')
        return
      }
    }

    setSaving(true)
    try {
      const payloadBody = {
        title: title.trim(),
        titleFr: titleFr.trim(),
        category,
        listingCategory,
        propertyType,
        status,
        published: publish,
        featured,
        price: price === '' ? 0 : Number(price),
        currency,
        pricePeriod: listingCategory === 'rent' && propertyType !== 'land' ? pricePeriod : 'total',
        visitFee: Number(visitFee) || 0,
        bookingFee: Number(bookingFee) || 0,
        feeCurrency,
        locationText: locationText.trim(),
        district: district || null,
        sector: sector || null,
        bedrooms: bedrooms === '' ? null : Number(bedrooms),
        bathrooms: bathrooms === '' ? null : Number(bathrooms),
        parkingSpaces: parkingSpaces === '' ? null : Number(parkingSpaces),
        buildSizeSqm: buildSizeSqm === '' ? null : Number(buildSizeSqm),
        plotSizeSqm: plotSizeSqm === '' ? null : Number(plotSizeSqm),
        floors: floors === '' ? null : Number(floors),
        yearBuilt: yearBuilt === '' ? null : Number(yearBuilt),
        furnished,
        views: views.trim(),
        zoning: zoning.trim(),
        proximity: proximity.trim(),
        proximityFr: proximityFr.trim(),
        description,
        descriptionFr,
        development: development || null,
        agent: agent || null,
        owner: owner || null,
        features: selectedFeatures,
        galleryIds: gallery.map((g) => g.id),
        virtualTourUrl: virtualTourUrl.trim(),
        instagramUrl: instagramUrl.trim(),
      }

      const url = isEdit ? `/api/admin/properties/${initialData!.id}` : '/api/admin/properties'
      const method = isEdit ? 'PATCH' : 'POST'
      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payloadBody),
      })
      const json = await res.json().catch(() => null)
      if (!res.ok) {
        setError(json?.error || 'Could not save property.')
        return
      }

      router.push(publish ? '/zawa/admin/properties' : '/zawa/admin/drafts')
      router.refresh()
    } finally {
      setSaving(false)
    }
  }

  const mainPhoto = gallery[0] || null
  const subPhotos = gallery.slice(1)

  return (
    <div className="zawa-admin-wrap">
      <div className="zawa-admin-head">
        <div>
          <h1 className="zawa-admin-title">{isEdit ? 'Edit property' : 'Add property'}</h1>
          {initialData?.reference && (
            <p className="zawa-admin-subtitle">{initialData.reference}</p>
          )}
        </div>
        <Link href="/zawa/admin/properties" className="zawa-btn-secondary">
          <ArrowLeft size={16} aria-hidden="true" />
          <span>Back to properties</span>
        </Link>
      </div>

      {error && <div className="zawa-alert zawa-alert--danger">{error}</div>}
      {notice && <div className="zawa-alert zawa-alert--success">{notice}</div>}

      <div className="zawa-card zawa-form-card">
        {/* 1. Basic Information */}
        <section className="zawa-form-section">
          <h2 className="zawa-section-title">Basic information</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-8">
              <label className="zawa-label" htmlFor="prop-title">
                Property title *
              </label>
              <input
                id="prop-title"
                className="zawa-input"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern 5-Bedroom Villa in Kinyinya"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-price">
                Price
              </label>
              <div className="zawa-inline-group">
                <input
                  id="prop-price"
                  type="number"
                  min={0}
                  className="zawa-input"
                  value={price}
                  onChange={(e) => setPrice(e.target.value)}
                  placeholder="0"
                />
                <select
                  className="zawa-select zawa-select--compact"
                  value={currency}
                  onChange={(e) => setCurrency(e.target.value)}
                  aria-label="Currency"
                >
                  <option value="RWF">RWF</option>
                  <option value="USD">USD</option>
                </select>
              </div>
            </div>

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-listing">
                Listing
              </label>
              <select
                id="prop-listing"
                className="zawa-select"
                value={listingCategory}
                onChange={(e) => setListingCategory(e.target.value)}
              >
                <option value="sale">For Sale</option>
                <option value="rent">For Rent</option>
              </select>
            </div>

            {listingCategory === 'rent' && propertyType !== 'land' && (
              <div className="zawa-col-3">
                <label className="zawa-label" htmlFor="prop-period">
                  Billing period
                </label>
                <select
                  id="prop-period"
                  className="zawa-select"
                  value={pricePeriod}
                  onChange={(e) => setPricePeriod(e.target.value)}
                >
                  <option value="monthly">Per month</option>
                  <option value="yearly">Per year</option>
                </select>
              </div>
            )}

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-category">
                Category
              </label>
              <select
                id="prop-category"
                className="zawa-select"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
              >
                <option value="residential">Residential</option>
                <option value="commercial">Commercial</option>
                <option value="developments">Developments</option>
                <option value="land">Land</option>
              </select>
            </div>

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-type">
                Property type
              </label>
              <select
                id="prop-type"
                className="zawa-select"
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
              >
                <option value="house">House</option>
                <option value="apartment">Apartment</option>
                <option value="townhouse">Townhouse</option>
                <option value="semi_detached">Semi Detached</option>
                <option value="studio">Studio</option>
                <option value="office">Office</option>
                <option value="retail">Retail</option>
                <option value="commercial">Commercial Store</option>
                <option value="industrial">Industrial</option>
                <option value="land">Land</option>
              </select>
            </div>

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-status">
                Availability status
              </label>
              <select
                id="prop-status"
                className="zawa-select"
                value={status}
                onChange={(e) => setStatus(e.target.value)}
              >
                <option value="available">Available</option>
                <option value="reserved">Reserved</option>
                <option value="under_construction">Under Construction</option>
                <option value="occupied">Occupied</option>
                <option value="sold">Sold</option>
                <option value="inactive">Inactive (Hidden)</option>
              </select>
            </div>

            <div className="zawa-col-3 zawa-checkbox-align">
              <label className="zawa-check-row">
                <input
                  type="checkbox"
                  checked={featured}
                  onChange={(e) => setFeatured(e.target.checked)}
                />
                <span>Featured on home page</span>
              </label>
            </div>
          </div>
        </section>

        {/* 2. Location & Details */}
        <section className="zawa-form-section">
          <h2 className="zawa-section-title">Location & details</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-loc-text">
                Location / Address
              </label>
              <input
                id="prop-loc-text"
                className="zawa-input"
                value={locationText}
                onChange={(e) => setLocationText(e.target.value)}
                placeholder="e.g. Kinyinya Hill, Kigali"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-district">
                District
              </label>
              <select
                id="prop-district"
                className="zawa-select"
                value={district}
                onChange={(e) => {
                  setDistrict(e.target.value)
                  setSector('')
                }}
              >
                <option value="">Select district</option>
                {districts.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-sector">
                Sector
              </label>
              <select
                id="prop-sector"
                className="zawa-select"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
                disabled={!district || availableSectors.length === 0}
              >
                <option value="">
                  {district ? 'Select sector (optional)' : 'Choose district first'}
                </option>
                {availableSectors.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-beds">
                Bedrooms
              </label>
              <input
                id="prop-beds"
                type="number"
                min={0}
                className="zawa-input"
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-baths">
                Bathrooms
              </label>
              <input
                id="prop-baths"
                type="number"
                min={0}
                step="0.5"
                className="zawa-input"
                value={bathrooms}
                onChange={(e) => setBathrooms(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-parking">
                Parking spaces
              </label>
              <input
                id="prop-parking"
                type="number"
                min={0}
                className="zawa-input"
                value={parkingSpaces}
                onChange={(e) => setParkingSpaces(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-build">
                Build size (m²)
              </label>
              <input
                id="prop-build"
                type="number"
                min={0}
                className="zawa-input"
                value={buildSizeSqm}
                onChange={(e) => setBuildSizeSqm(e.target.value)}
              />
            </div>

            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-plot">
                Plot size (m²)
              </label>
              <input
                id="prop-plot"
                type="number"
                min={0}
                className="zawa-input"
                value={plotSizeSqm}
                onChange={(e) => setPlotSizeSqm(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-floors">
                Floors
              </label>
              <input
                id="prop-floors"
                type="number"
                min={0}
                className="zawa-input"
                value={floors}
                onChange={(e) => setFloors(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-year">
                Year built
              </label>
              <input
                id="prop-year"
                type="number"
                min={1900}
                className="zawa-input"
                value={yearBuilt}
                onChange={(e) => setYearBuilt(e.target.value)}
              />
            </div>
            <div className="zawa-col-3">
              <label className="zawa-label" htmlFor="prop-furnished">
                Furnished
              </label>
              <select
                id="prop-furnished"
                className="zawa-select"
                value={furnished}
                onChange={(e) => setFurnished(e.target.value)}
              >
                <option value="">Select option</option>
                <option value="fully_furnished">Fully Furnished</option>
                <option value="semi_furnished">Semi Furnished</option>
                <option value="unfurnished">Unfurnished</option>
              </select>
            </div>
          </div>
        </section>

        {/* 3. Additional Details */}
        <section className="zawa-form-section">
          <h2 className="zawa-section-title">Additional details</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-views">
                Views
              </label>
              <input
                id="prop-views"
                className="zawa-input"
                value={views}
                onChange={(e) => setViews(e.target.value)}
                placeholder="e.g. City hill view"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-zoning">
                Zoning
              </label>
              <input
                id="prop-zoning"
                className="zawa-input"
                value={zoning}
                onChange={(e) => setZoning(e.target.value)}
                placeholder="e.g. Residential R1"
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-proximity">
                In close proximity to
              </label>
              <input
                id="prop-proximity"
                className="zawa-input"
                value={proximity}
                onChange={(e) => setProximity(e.target.value)}
                placeholder="e.g. KICS, Green Hills Academy"
              />
            </div>

            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-dev">
                Part of a development?
              </label>
              <select
                id="prop-dev"
                className="zawa-select"
                value={development}
                onChange={(e) => setDevelopment(e.target.value)}
              >
                <option value="">Not part of a development</option>
                {developments.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-agent">
                Listing agent
              </label>
              <select
                id="prop-agent"
                className="zawa-select"
                value={agent}
                onChange={(e) => setAgent(e.target.value)}
              >
                <option value="">Default (ZAWADI HOMES)</option>
                {agents.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </select>
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-owner">
                Property owner (private)
              </label>
              <select
                id="prop-owner"
                className="zawa-select"
                value={owner}
                onChange={(e) => setOwner(e.target.value)}
              >
                <option value="">None linked</option>
                {owners.map((o) => (
                  <option key={o.id} value={o.id}>
                    {o.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-visit-fee">
                Visit charge
              </label>
              <input
                id="prop-visit-fee"
                type="number"
                min={0}
                className="zawa-input"
                value={visitFee}
                onChange={(e) => setVisitFee(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-book-fee">
                Booking fee
              </label>
              <input
                id="prop-book-fee"
                type="number"
                min={0}
                className="zawa-input"
                value={bookingFee}
                onChange={(e) => setBookingFee(e.target.value)}
              />
            </div>
            <div className="zawa-col-4">
              <label className="zawa-label" htmlFor="prop-fee-cur">
                Fee currency
              </label>
              <select
                id="prop-fee-cur"
                className="zawa-select"
                value={feeCurrency}
                onChange={(e) => setFeeCurrency(e.target.value)}
              >
                <option value="RWF">RWF</option>
                <option value="USD">USD</option>
              </select>
            </div>
          </div>
        </section>

        {/* 4. Features, Amenities & Ideal For (Elimo 2-column checkboxes) */}
        <section className="zawa-form-section">
          <div className="zawa-section-head">
            <h2 className="zawa-section-title">Features & amenities</h2>
            <Link href="/zawa/admin/features" className="zawa-link">
              Manage list
            </Link>
          </div>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-6">
              <h3 className="zawa-subhead">Property features</h3>
              <div className="zawa-check-grid">
                {featureGroups.feature.length === 0 ? (
                  <p className="zawa-muted">No features added yet.</p>
                ) : (
                  featureGroups.feature.map((item) => (
                    <label key={item.id} className="zawa-check-row">
                      <input
                        type="checkbox"
                        checked={selectedFeatures.includes(item.id)}
                        onChange={() => toggleFeature(item.id)}
                      />
                      <span>{item.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            <div className="zawa-col-6">
              <h3 className="zawa-subhead">Amenities</h3>
              <div className="zawa-check-grid">
                {featureGroups.amenity.length === 0 ? (
                  <p className="zawa-muted">No amenities added yet.</p>
                ) : (
                  featureGroups.amenity.map((item) => (
                    <label key={item.id} className="zawa-check-row">
                      <input
                        type="checkbox"
                        checked={selectedFeatures.includes(item.id)}
                        onChange={() => toggleFeature(item.id)}
                      />
                      <span>{item.name}</span>
                    </label>
                  ))
                )}
              </div>
            </div>

            {featureGroups.ideal_for.length > 0 && (
              <div className="zawa-col-12">
                <h3 className="zawa-subhead">Ideal for</h3>
                <div className="zawa-check-grid zawa-check-grid--4">
                  {featureGroups.ideal_for.map((item) => (
                    <label key={item.id} className="zawa-check-row">
                      <input
                        type="checkbox"
                        checked={selectedFeatures.includes(item.id)}
                        onChange={() => toggleFeature(item.id)}
                      />
                      <span>{item.name}</span>
                    </label>
                  ))}
                </div>
              </div>
            )}
          </div>
        </section>

        {/* 5. Description & Direct Multi-Photo Upload */}
        <section className="zawa-form-section">
          <h2 className="zawa-section-title">Description & media</h2>

          <div className="zawa-field">
            <label className="zawa-label" htmlFor="prop-desc">
              Description
            </label>
            <textarea
              id="prop-desc"
              className="zawa-textarea"
              rows={5}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Write a clear description of the property..."
            />
          </div>

          <button
            type="button"
            className="zawa-disclosure-btn"
            onClick={() => setShowFrench((prev) => !prev)}
          >
            {showFrench ? <ChevronDown size={15} /> : <ChevronRight size={15} />}
            <span>French translation (optional)</span>
          </button>

          {showFrench && (
            <div className="zawa-french-box">
              <div className="zawa-field">
                <label className="zawa-label" htmlFor="prop-title-fr">
                  Title (French)
                </label>
                <input
                  id="prop-title-fr"
                  className="zawa-input"
                  value={titleFr}
                  onChange={(e) => setTitleFr(e.target.value)}
                />
              </div>
              <div className="zawa-field">
                <label className="zawa-label" htmlFor="prop-desc-fr">
                  Description (French)
                </label>
                <textarea
                  id="prop-desc-fr"
                  className="zawa-textarea"
                  rows={4}
                  value={descriptionFr}
                  onChange={(e) => setDescriptionFr(e.target.value)}
                />
              </div>
              <div className="zawa-field">
                <label className="zawa-label" htmlFor="prop-prox-fr">
                  In close proximity to (French)
                </label>
                <input
                  id="prop-prox-fr"
                  className="zawa-input"
                  value={proximityFr}
                  onChange={(e) => setProximityFr(e.target.value)}
                />
              </div>
            </div>
          )}

          <div className="zawa-grid zawa-grid--12 zawa-media-grid">
            <div className="zawa-col-6">
              <label className="zawa-label">Property main image</label>
              <label className="zawa-upload-box">
                <Upload size={18} aria-hidden="true" />
                <span>{uploadingMain ? 'Uploading main photo...' : 'Choose main photo'}</span>
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingMain}
                  onChange={handleMainImageChange}
                  hidden
                />
              </label>

              {mainPhoto && (
                <div className="zawa-main-preview">
                  <img src={mainPhoto.thumbUrl} alt={mainPhoto.alt} />
                  <button
                    type="button"
                    className="zawa-photo-remove"
                    onClick={() => removePhoto(mainPhoto.id)}
                    aria-label="Remove main photo"
                  >
                    <X size={14} />
                  </button>
                  <span className="zawa-main-tag">Main photo</span>
                </div>
              )}
            </div>

            <div className="zawa-col-6">
              <label className="zawa-label">Other gallery images</label>
              <label className="zawa-upload-box">
                <Upload size={18} aria-hidden="true" />
                <span>
                  {uploadingGallery
                    ? `Uploading ${uploadProgress.done} of ${uploadProgress.total}...`
                    : 'Select multiple photos at once'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  multiple
                  disabled={uploadingGallery}
                  onChange={handleGalleryChange}
                  hidden
                />
              </label>

              {uploadingGallery && (
                <div className="zawa-progress">
                  <div
                    className="zawa-progress__bar"
                    style={{
                      width: `${
                        uploadProgress.total > 0
                          ? Math.round((uploadProgress.done / uploadProgress.total) * 100)
                          : 0
                      }%`,
                    }}
                  />
                </div>
              )}

              {subPhotos.length > 0 && (
                <div className="zawa-gallery-grid">
                  {subPhotos.map((photo) => (
                    <div key={photo.id} className="zawa-gallery-item">
                      <img src={photo.thumbUrl} alt={photo.alt} />
                      <button
                        type="button"
                        className="zawa-photo-remove"
                        onClick={() => removePhoto(photo.id)}
                        aria-label="Remove photo"
                      >
                        <X size={13} />
                      </button>
                      <button
                        type="button"
                        className="zawa-make-main-btn"
                        onClick={() => makeMainPhoto(photo.id)}
                      >
                        Main
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* 6. Video & Social Media */}
        <section className="zawa-form-section zawa-form-section--last">
          <h2 className="zawa-section-title">Video & social links</h2>
          <div className="zawa-grid zawa-grid--12">
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="prop-yt">
                YouTube / Virtual tour URL
              </label>
              <input
                id="prop-yt"
                type="url"
                className="zawa-input"
                value={virtualTourUrl}
                onChange={(e) => setVirtualTourUrl(e.target.value)}
                placeholder="https://www.youtube.com/watch?v=..."
              />
              {embedPreview && (
                <div className="zawa-embed-preview">
                  <iframe
                    src={embedPreview}
                    title="Video preview"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
              )}
            </div>
            <div className="zawa-col-6">
              <label className="zawa-label" htmlFor="prop-ig">
                Instagram URL
              </label>
              <input
                id="prop-ig"
                type="url"
                className="zawa-input"
                value={instagramUrl}
                onChange={(e) => setInstagramUrl(e.target.value)}
                placeholder="https://www.instagram.com/reel/..."
              />
            </div>
          </div>
        </section>

        <div className="zawa-form-footer">
          <Link href="/zawa/admin/properties" className="zawa-btn-secondary">
            Cancel
          </Link>
          <button
            type="button"
            className="zawa-btn-outline"
            disabled={saving || uploadingMain || uploadingGallery}
            onClick={() => submitForm(false)}
          >
            {saving ? 'Saving...' : 'Save as draft'}
          </button>
          <button
            type="button"
            className="zawa-admin-primary-btn"
            disabled={saving || uploadingMain || uploadingGallery}
            onClick={() => submitForm(true)}
          >
            {saving ? 'Saving...' : isEdit ? 'Update property' : 'Publish property'}
          </button>
        </div>
      </div>
    </div>
  )
}
