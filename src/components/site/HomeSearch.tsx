'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from '@/i18n/routing'
import { Building2, Layers, MapPin, Search, Tag } from 'lucide-react'

interface LocationOption {
  id: string | number
  name: string
  slug: string
}

export function HomeSearch({
  locale,
  districts = [],
}: {
  locale: string
  districts?: LocationOption[]
}) {
  const router = useRouter()
  const isFr = locale === 'fr'

  const [category, setCategory] = useState('all')
  const [propertyType, setPropertyType] = useState('all')
  const [district, setDistrict] = useState('all')
  const [sector, setSector] = useState('all')
  const [sectors, setSectors] = useState<LocationOption[]>([])

  useEffect(() => {
    if (!district || district === 'all') {
      setSectors([])
      setSector('all')
      return
    }
    let cancelled = false
    fetch(`/api/v1/locations?parent=${encodeURIComponent(district)}&level=sector`)
      .then((res) => (res.ok ? res.json() : { items: [] }))
      .then((json) => {
        if (!cancelled) setSectors(Array.isArray(json.items) ? json.items : [])
      })
      .catch(() => {
        if (!cancelled) setSectors([])
      })
    return () => {
      cancelled = true
    }
  }, [district])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    const query: Record<string, string> = {}
    if (category !== 'all') query.category = category
    if (propertyType !== 'all') query.type = propertyType
    if (district !== 'all') query.district = district
    if (district !== 'all' && sector !== 'all') query.sector = sector

    router.push({
      pathname: '/properties',
      query,
    } as any)
  }

  return (
    <form
      onSubmit={handleSearch}
      className="relative overflow-hidden bg-surface text-ink p-4 sm:p-5 rounded-[18px] border border-[#C9A66B]/35 shadow-[0_24px_56px_rgba(0,0,0,0.22)] grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r from-[#0F3B4C] via-[#C9A66B] to-[#0F3B4C]"
      />
      <div>
        <label
          htmlFor="home-search-category"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-1.5"
        >
          <Tag className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
          <span>{isFr ? 'Catégorie' : 'Category'}</span>
        </label>
        <select
          id="home-search-category"
          value={category}
          onChange={(e) => setCategory(e.target.value)}
          className="w-full min-h-[46px] bg-canvas/80 hover:bg-canvas border border-border rounded-[10px] px-3.5 text-sm font-medium text-ink transition-colors"
        >
          <option value="all">{isFr ? 'Tous' : 'All'}</option>
          <option value="sale">{isFr ? 'À vendre' : 'For sale'}</option>
          <option value="rent">{isFr ? 'À louer' : 'For rent'}</option>
        </select>
      </div>

      <div>
        <label
          htmlFor="home-search-district"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-1.5"
        >
          <MapPin className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
          <span>District</span>
        </label>
        <select
          id="home-search-district"
          value={district}
          onChange={(e) => {
            setDistrict(e.target.value)
            setSector('all')
          }}
          className="w-full min-h-[46px] bg-canvas/80 hover:bg-canvas border border-border rounded-[10px] px-3.5 text-sm font-medium text-ink transition-colors"
        >
          <option value="all">{isFr ? 'Tous les districts' : 'All districts'}</option>
          {districts.length > 0 ? (
            districts.map((d) => (
              <option key={String(d.id)} value={d.slug}>
                {d.name}
              </option>
            ))
          ) : (
            <>
              <option value="gasabo">Gasabo</option>
              <option value="kicukiro">Kicukiro</option>
              <option value="nyarugenge">Nyarugenge</option>
            </>
          )}
        </select>
      </div>

      <div>
        <label
          htmlFor="home-search-sector"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-1.5"
        >
          <Layers className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
          <span>{isFr ? 'Secteur' : 'Sector'}</span>
        </label>
        <select
          id="home-search-sector"
          value={sector}
          disabled={district === 'all' || sectors.length === 0}
          onChange={(e) => setSector(e.target.value)}
          className="w-full min-h-[46px] bg-canvas/80 hover:bg-canvas border border-border rounded-[10px] px-3.5 text-sm font-medium text-ink disabled:opacity-60 transition-colors"
        >
          <option value="all">
            {district === 'all'
              ? isFr
                ? 'Choisissez un district'
                : 'Select district'
              : isFr
                ? 'Tous les secteurs'
                : 'All sectors'}
          </option>
          {sectors.map((s) => (
            <option key={String(s.id)} value={s.slug}>
              {s.name}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="home-search-type"
          className="flex items-center gap-1.5 text-[11px] font-semibold text-muted uppercase tracking-[0.08em] mb-1.5"
        >
          <Building2 className="w-3.5 h-3.5 text-secondary" aria-hidden="true" />
          <span>{isFr ? 'Type de bien' : 'Property type'}</span>
        </label>
        <select
          id="home-search-type"
          value={propertyType}
          onChange={(e) => setPropertyType(e.target.value)}
          className="w-full min-h-[46px] bg-canvas/80 hover:bg-canvas border border-border rounded-[10px] px-3.5 text-sm font-medium text-ink transition-colors"
        >
          <option value="all">{isFr ? 'Tous' : 'All'}</option>
          <option value="house">{isFr ? 'Maison' : 'House'}</option>
          <option value="apartment">{isFr ? 'Appartement' : 'Apartment'}</option>
          <option value="studio">Studio</option>
          <option value="office">{isFr ? 'Bureau' : 'Office'}</option>
          <option value="commercial">{isFr ? 'Local commercial' : 'Commercial store'}</option>
          <option value="land">{isFr ? 'Terrain' : 'Land'}</option>
        </select>
      </div>

      <div className="flex items-end">
        <button
          type="submit"
          className="w-full min-h-[46px] bg-primary text-white font-semibold rounded-[10px] px-5 text-[15px] inline-flex items-center justify-center gap-2 hover:bg-[#0b2d3a] shadow-sm hover:shadow-md transition-all cursor-pointer"
        >
          <Search className="w-4 h-4 text-accent" aria-hidden="true" />
          <span>{isFr ? 'Rechercher' : 'Search'}</span>
        </button>
      </div>
    </form>
  )
}
