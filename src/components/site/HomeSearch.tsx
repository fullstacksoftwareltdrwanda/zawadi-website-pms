'use client'

import React, { useMemo, useState } from 'react'
import { useRouter } from '@/i18n/routing'
import { ChevronDown, ChevronUp, Search } from 'lucide-react'
import { ZawaButton } from '@/components/ui/button'
import { ZawaInput, ZawaSelect } from '@/components/ui/primitives'

interface DistrictItem {
  id: string | number
  name: string
  slug: string
}

interface SectorItem {
  id: string | number
  name: string
  slug: string
}

type SearchTabKey = 'rent' | 'sale' | 'developments' | 'commercial'

export function HomeSearch({
  locale,
  districts,
}: {
  locale: string
  districts: DistrictItem[]
}) {
  const isFr = locale === 'fr'
  const router = useRouter()

  const [activeTab, setActiveTab] = useState<SearchTabKey>('rent')
  const [category, setCategory] = useState<'all' | 'rent' | 'sale'>('rent')
  const [propertyType, setPropertyType] = useState('all')
  const [district, setDistrict] = useState('all')
  const [sector, setSector] = useState('all')
  const [maxPrice, setMaxPrice] = useState('')
  const [sectors, setSectors] = useState<SectorItem[]>([])
  const [advancedOpen, setAdvancedOpen] = useState(false)
  const [beds, setBeds] = useState('')
  const [baths, setBaths] = useState('')
  const [refCode, setRefCode] = useState('')

  const tabs: Array<{ key: SearchTabKey; label: string }> = useMemo(
    () => [
      { key: 'rent', label: isFr ? 'À louer' : 'For Rent' },
      { key: 'sale', label: isFr ? 'À vendre' : 'For Sale' },
      { key: 'developments', label: isFr ? 'Projets' : 'Developments' },
      { key: 'commercial', label: isFr ? 'Commercial' : 'Commercial' },
    ],
    [isFr]
  )

  const activeIndex = Math.max(
    0,
    tabs.findIndex((t) => t.key === activeTab)
  )

  const handleTabSelect = (key: SearchTabKey) => {
    setActiveTab(key)
    if (key === 'rent') {
      setCategory('rent')
      if (propertyType === 'commercial' || propertyType === 'office') {
        setPropertyType('all')
      }
    } else if (key === 'sale') {
      setCategory('sale')
      if (propertyType === 'commercial' || propertyType === 'office') {
        setPropertyType('all')
      }
    } else if (key === 'commercial') {
      setCategory('all')
      setPropertyType('commercial')
    } else if (key === 'developments') {
      setCategory('sale')
      setPropertyType('all')
    }
  }

  const handleCategoryChange = (val: 'all' | 'rent' | 'sale') => {
    setCategory(val)
    if (val === 'rent') setActiveTab('rent')
    else if (val === 'sale' && activeTab !== 'developments') setActiveTab('sale')
  }

  const handleDistrictChange = async (slug: string) => {
    setDistrict(slug)
    setSector('all')
    setSectors([])

    if (slug && slug !== 'all') {
      try {
        const res = await fetch(`/api/v1/locations?parent=${encodeURIComponent(slug)}&level=sector`)
        if (res.ok) {
          const json = await res.json()
          setSectors(Array.isArray(json.items) ? json.items : [])
        }
      } catch {
        setSectors([])
      }
    }
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    if (activeTab === 'developments' && district === 'all' && !maxPrice.trim()) {
      router.push('/developments')
      return
    }

    const query: Record<string, string> = {}
    if (category && category !== 'all') query.category = category
    if (activeTab === 'developments') query.status = 'under_construction'
    if (propertyType && propertyType !== 'all') query.type = propertyType
    if (district && district !== 'all') query.district = district
    if (sector && sector !== 'all') query.sector = sector

    const cleanMax = maxPrice.replace(/[^0-9]/g, '')
    if (cleanMax && Number(cleanMax) > 0) {
      query.maxPriceRwf = cleanMax
    }
    if (beds) query.beds = beds
    if (baths) query.baths = baths
    if (refCode.trim()) query.ref = refCode.trim()

    router.push({ pathname: '/properties', query })
  }

  return (
    <div className="w-full">
      {/* 4-tab switcher with sliding indicator (250ms, cubic-bezier(0.22, 1, 0.36, 1)) */}
      <div
        role="tablist"
        aria-label={isFr ? 'Type de recherche' : 'Property search category'}
        className="relative grid grid-cols-2 sm:grid-cols-4 w-full sm:w-fit bg-[#071E2B] border border-white/15 rounded-t-[12px] p-1 overflow-hidden"
      >
        <span
          aria-hidden="true"
          className="hidden sm:block absolute top-1 bottom-1 left-1 w-[calc(25%-2px)] rounded-[8px] bg-surface transition-transform duration-[250ms] ease-[cubic-bezier(0.22,1,0.36,1)] pointer-events-none"
          style={{ transform: `translateX(${activeIndex * 100}%)` }}
        />
        {tabs.map((tab) => {
          const isSelected = activeTab === tab.key
          return (
            <button
              key={tab.key}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => handleTabSelect(tab.key)}
              className={`relative z-10 min-h-[40px] px-4 sm:px-5 py-2 rounded-[8px] text-sm font-medium transition-colors duration-150 cursor-pointer whitespace-nowrap ${
                isSelected
                  ? 'bg-surface sm:bg-transparent text-primary'
                  : 'text-white/85 hover:text-white'
              }`}
            >
              {tab.label}
            </button>
          )
        })}
      </div>

      {/* Main search form bar */}
      <form
        onSubmit={onSubmit}
        role="search"
        aria-label={isFr ? 'Recherche de biens' : 'Property search'}
        className="bg-surface text-ink border border-border rounded-b-[12px] rounded-tr-[12px] p-4 sm:p-5 shadow-md"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-3 items-end">
          <div className="lg:col-span-2 flex flex-col gap-1">
            <label
              htmlFor="home-search-category"
              className="text-xs font-semibold uppercase tracking-wider text-muted"
            >
              {isFr ? 'Catégorie' : 'Category'}
            </label>
            <ZawaSelect
              id="home-search-category"
              value={category}
              onChange={(e) => handleCategoryChange(e.target.value as 'all' | 'rent' | 'sale')}
            >
              <option value="all">{isFr ? 'Tout voir' : 'All'}</option>
              <option value="rent">{isFr ? 'À louer' : 'For rent'}</option>
              <option value="sale">{isFr ? 'À vendre' : 'For sale'}</option>
            </ZawaSelect>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-1">
            <label
              htmlFor="home-search-type"
              className="text-xs font-semibold uppercase tracking-wider text-muted"
            >
              {isFr ? 'Type de bien' : 'Property type'}
            </label>
            <ZawaSelect
              id="home-search-type"
              value={propertyType}
              onChange={(e) => setPropertyType(e.target.value)}
            >
              <option value="all">{isFr ? 'Tous les types' : 'All types'}</option>
              <option value="house">{isFr ? 'Maison' : 'House'}</option>
              <option value="apartment">{isFr ? 'Appartement' : 'Apartment'}</option>
              <option value="townhouse">{isFr ? 'Maison de ville' : 'Townhouse'}</option>
              <option value="semi_detached">{isFr ? 'Jumelée' : 'Semi detached'}</option>
              <option value="studio">{isFr ? 'Studio' : 'Studio'}</option>
              <option value="office">{isFr ? 'Bureau' : 'Office'}</option>
              <option value="retail">{isFr ? 'Commerce' : 'Retail'}</option>
              <option value="commercial">{isFr ? 'Local commercial' : 'Commercial store'}</option>
              <option value="industrial">{isFr ? 'Industriel' : 'Industrial'}</option>
              <option value="land">{isFr ? 'Terrain' : 'Land'}</option>
            </ZawaSelect>
          </div>

          <div className="lg:col-span-3 flex flex-col gap-1">
            <label
              htmlFor="home-search-district"
              className="text-xs font-semibold uppercase tracking-wider text-muted"
            >
              {isFr ? 'District' : 'Location'}
            </label>
            <ZawaSelect
              id="home-search-district"
              value={district}
              onChange={(e) => handleDistrictChange(e.target.value)}
            >
              <option value="all">{isFr ? 'Tout le Rwanda' : 'All locations'}</option>
              {districts.map((d) => (
                <option key={d.slug} value={d.slug}>
                  {d.name}
                </option>
              ))}
            </ZawaSelect>
          </div>

          {sectors.length > 0 && (
            <div className="lg:col-span-2 flex flex-col gap-1">
              <label
                htmlFor="home-search-sector"
                className="text-xs font-semibold uppercase tracking-wider text-muted"
              >
                {isFr ? 'Secteur' : 'Sector'}
              </label>
              <ZawaSelect
                id="home-search-sector"
                value={sector}
                onChange={(e) => setSector(e.target.value)}
              >
                <option value="all">{isFr ? 'Tous' : 'All sectors'}</option>
                {sectors.map((s) => (
                  <option key={s.slug} value={s.slug}>
                    {s.name}
                  </option>
                ))}
              </ZawaSelect>
            </div>
          )}

          <div className={`${sectors.length > 0 ? 'lg:col-span-2' : 'lg:col-span-2'} flex flex-col gap-1`}>
            <label
              htmlFor="home-search-max-price"
              className="text-xs font-semibold uppercase tracking-wider text-muted"
            >
              {isFr ? 'Budget max (RWF)' : 'Max price (RWF)'}
            </label>
            <ZawaInput
              id="home-search-max-price"
              type="number"
              min={0}
              step={100000}
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              placeholder="250 000 000"
            />
          </div>

          <div className={`${sectors.length > 0 ? 'lg:col-span-12' : 'lg:col-span-2'} flex justify-end`}>
            <ZawaButton type="submit" variant="primary" size="default" className="w-full">
              <Search className="w-4 h-4 shrink-0" strokeWidth={1.75} aria-hidden="true" />
              <span>{isFr ? 'Rechercher' : 'Search'}</span>
            </ZawaButton>
          </div>
        </div>

        <div className="pt-3 mt-3 border-t border-border/70">
          <button
            type="button"
            onClick={() => setAdvancedOpen((v) => !v)}
            aria-expanded={advancedOpen}
            className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-primary hover:underline cursor-pointer"
          >
            {advancedOpen ? (
              <ChevronUp className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            ) : (
              <ChevronDown className="w-4 h-4" strokeWidth={1.75} aria-hidden="true" />
            )}
            <span>{isFr ? 'Recherche avancée' : 'Advanced search'}</span>
          </button>

          {advancedOpen && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-3">
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="home-search-beds"
                  className="text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  {isFr ? 'Chambres (min)' : 'Bedrooms'}
                </label>
                <ZawaSelect
                  id="home-search-beds"
                  value={beds}
                  onChange={(e) => setBeds(e.target.value)}
                >
                  <option value="">{isFr ? 'Indifférent' : 'Any bedrooms'}</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={String(n)}>
                      {n}+
                    </option>
                  ))}
                </ZawaSelect>
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="home-search-baths"
                  className="text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  {isFr ? 'Salles de bain (min)' : 'Bathrooms'}
                </label>
                <ZawaSelect
                  id="home-search-baths"
                  value={baths}
                  onChange={(e) => setBaths(e.target.value)}
                >
                  <option value="">{isFr ? 'Indifférent' : 'Any bathrooms'}</option>
                  {[1, 2, 3, 4, 5, 6].map((n) => (
                    <option key={n} value={String(n)}>
                      {n}+
                    </option>
                  ))}
                </ZawaSelect>
              </div>
              <div className="flex flex-col gap-1">
                <label
                  htmlFor="home-search-ref"
                  className="text-xs font-semibold uppercase tracking-wider text-muted"
                >
                  {isFr ? 'Code du bien' : 'Property ID'}
                </label>
                <ZawaInput
                  id="home-search-ref"
                  type="text"
                  value={refCode}
                  onChange={(e) => setRefCode(e.target.value)}
                  placeholder="ZW-..."
                />
              </div>
            </div>
          )}
        </div>
      </form>
    </div>
  )
}
