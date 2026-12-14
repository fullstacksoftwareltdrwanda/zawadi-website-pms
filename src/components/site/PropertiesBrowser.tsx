'use client'

import React, { useEffect, useState } from 'react'
import { useRouter } from '@/i18n/routing'
import { LayoutGrid, Map as MapIcon, SlidersHorizontal, RotateCcw } from 'lucide-react'
import { PropertyCard } from './PropertyCard'
import { MapView, type MapPinItem } from './MapView'
import { EmptyState } from './EmptyState'
import { ZawaButton } from '@/components/ui/button'
import { ZawaInput, ZawaModal } from '@/components/ui/primitives'

interface LocationOption {
  id: string | number
  name: string
  slug: string
}

export interface PropertyFilterState {
  category: string
  type: string
  district: string
  sector: string
  maxPrice: string
  priceCurrency: 'RWF' | 'USD'
  statuses: string[]
  sort: string
  page: number
}

const DEFAULT_STATUSES = ['available', 'reserved', 'under_construction']

export function PropertiesBrowser({
  locale,
  districts,
  initialItems,
  initialTotalDocs,
  initialTotalPages,
  initialPage,
  initialFilters,
  initialMapPins,
  rwfPerUsd = 1400,
}: {
  locale: string
  districts: LocationOption[]
  initialItems: any[]
  initialTotalDocs: number
  initialTotalPages: number
  initialPage: number
  initialFilters: {
    category: string
    type: string
    district: string
    sector: string
    maxPriceRwf: string
    status: string
    sort: string
  }
  initialMapPins: MapPinItem[]
  rwfPerUsd?: number
}) {
  const isFr = locale === 'fr'
  const router = useRouter()

  const [viewMode, setViewMode] = useState<'grid' | 'map'>('grid')
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false)
  const [sectors, setSectors] = useState<LocationOption[]>([])

  const [category, setCategory] = useState(initialFilters.category || 'all')
  const [type, setType] = useState(initialFilters.type || 'all')
  const [district, setDistrict] = useState(initialFilters.district || 'all')
  const [sector, setSector] = useState(initialFilters.sector || 'all')
  const [priceCurrency, setPriceCurrency] = useState<'RWF' | 'USD'>('RWF')
  const [maxPriceInput, setMaxPriceInput] = useState(initialFilters.maxPriceRwf || '')
  const [statuses, setStatuses] = useState<string[]>(() =>
    initialFilters.status
      ? initialFilters.status.split(',').filter((s) => DEFAULT_STATUSES.includes(s))
      : [...DEFAULT_STATUSES]
  )
  const [sort, setSort] = useState(initialFilters.sort || 'featured')

  // Load sectors when district changes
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
        if (!cancelled) {
          setSectors(Array.isArray(json.items) ? json.items : [])
        }
      })
      .catch(() => {
        if (!cancelled) setSectors([])
      })

    return () => {
      cancelled = true
    }
  }, [district])

  const pushFiltersToUrl = (overrides?: Partial<{
    category: string
    type: string
    district: string
    sector: string
    maxPriceInput: string
    priceCurrency: 'RWF' | 'USD'
    statuses: string[]
    sort: string
    page: number
  }>) => {
    const nextCat = overrides?.category ?? category
    const nextType = overrides?.type ?? type
    const nextDist = overrides?.district ?? district
    const nextSec = overrides?.sector ?? sector
    const nextMaxRaw = overrides?.maxPriceInput ?? maxPriceInput
    const nextCurr = overrides?.priceCurrency ?? priceCurrency
    const nextStat = overrides?.statuses ?? statuses
    const nextSort = overrides?.sort ?? sort
    const nextPage = overrides?.page ?? 1

    const query: Record<string, string> = {}
    if (nextCat && nextCat !== 'all') query.category = nextCat
    if (nextType && nextType !== 'all') query.type = nextType
    if (nextDist && nextDist !== 'all') query.district = nextDist
    if (nextDist !== 'all' && nextSec && nextSec !== 'all') query.sector = nextSec

    const numPrice = Number(nextMaxRaw)
    if (Number.isFinite(numPrice) && numPrice > 0) {
      const rwfVal = nextCurr === 'USD' ? Math.round(numPrice * rwfPerUsd) : Math.round(numPrice)
      query.maxPriceRwf = String(rwfVal)
    }

    if (nextStat.length > 0 && nextStat.length < DEFAULT_STATUSES.length) {
      query.status = nextStat.join(',')
    }

    if (nextSort && nextSort !== 'featured') query.sort = nextSort
    if (nextPage > 1) query.page = String(nextPage)

    router.push({ pathname: '/properties', query } as any)
  }

  const resetFilters = () => {
    setCategory('all')
    setType('all')
    setDistrict('all')
    setSector('all')
    setMaxPriceInput('')
    setPriceCurrency('RWF')
    setStatuses([...DEFAULT_STATUSES])
    setSort('featured')
    router.push('/properties')
    setMobileFiltersOpen(false)
  }

  const toggleStatus = (val: string) => {
    const next = statuses.includes(val)
      ? statuses.filter((s) => s !== val)
      : [...statuses, val]
    const safeNext = next.length > 0 ? next : [val]
    setStatuses(safeNext)
    if (!mobileFiltersOpen) {
      pushFiltersToUrl({ statuses: safeNext, page: 1 })
    }
  }

  const statusLabels: Record<string, string> = {
    available: isFr ? 'Disponible' : 'Available',
    reserved: isFr ? 'Réservé' : 'Reserved',
    under_construction: isFr ? 'En construction' : 'Under construction',
  }

  const renderFiltersForm = (isDrawer: boolean) => {
    const idPrefix = isDrawer ? 'filters-drawer' : 'filters-sidebar'
    return (
      <div className="space-y-5">
        <div>
          <label
            htmlFor={`${idPrefix}-category`}
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Catégorie' : 'Category'}
          </label>
          <select
            id={`${idPrefix}-category`}
            value={category}
            onChange={(e) => {
              const val = e.target.value
              setCategory(val)
              if (!isDrawer) pushFiltersToUrl({ category: val, page: 1 })
            }}
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="all">{isFr ? 'Toutes' : 'All'}</option>
            <option value="sale">{isFr ? 'À vendre' : 'For sale'}</option>
            <option value="rent">{isFr ? 'À louer' : 'For rent'}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-type`}
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Type de bien' : 'Property type'}
          </label>
          <select
            id={`${idPrefix}-type`}
            value={type}
            onChange={(e) => {
              const val = e.target.value
              setType(val)
              if (!isDrawer) pushFiltersToUrl({ type: val, page: 1 })
            }}
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="all">{isFr ? 'Tous les types' : 'All types'}</option>
            <option value="house">{isFr ? 'Maison' : 'House'}</option>
            <option value="apartment">{isFr ? 'Appartement' : 'Apartment'}</option>
            <option value="studio">Studio</option>
            <option value="office">{isFr ? 'Bureau' : 'Office'}</option>
            <option value="commercial">{isFr ? 'Local commercial' : 'Commercial store'}</option>
            <option value="land">{isFr ? 'Terrain' : 'Land'}</option>
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-district`}
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            District
          </label>
          <select
            id={`${idPrefix}-district`}
            value={district}
            onChange={(e) => {
              const val = e.target.value
              setDistrict(val)
              setSector('all')
              if (!isDrawer) pushFiltersToUrl({ district: val, sector: 'all', page: 1 })
            }}
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="all">{isFr ? 'Tous les districts' : 'All districts'}</option>
            {districts.map((d) => (
              <option key={String(d.id)} value={d.slug}>
                {d.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor={`${idPrefix}-sector`}
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Secteur' : 'Sector'}
          </label>
          <select
            id={`${idPrefix}-sector`}
            value={sector}
            disabled={district === 'all' || sectors.length === 0}
            onChange={(e) => {
              const val = e.target.value
              setSector(val)
              if (!isDrawer) pushFiltersToUrl({ sector: val, page: 1 })
            }}
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3 text-sm text-ink disabled:opacity-50"
          >
            <option value="all">
              {district === 'all'
                ? isFr
                  ? 'Choisissez un district'
                  : 'Choose a district first'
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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label
              htmlFor={`${idPrefix}-max-price`}
              className="text-xs font-semibold uppercase tracking-wider text-muted"
            >
              {isFr ? 'Budget max' : 'Max price'}
            </label>
            <div className="inline-flex rounded-[8px] border border-border overflow-hidden text-xs">
              {(['RWF', 'USD'] as const).map((curr) => (
                <button
                  key={curr}
                  type="button"
                  onClick={() => setPriceCurrency(curr)}
                  className={`px-2.5 py-1 font-medium cursor-pointer ${
                    priceCurrency === curr ? 'bg-primary text-white' : 'bg-surface text-muted'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
          <div className="flex gap-2">
            <ZawaInput
              id={`${idPrefix}-max-price`}
              type="number"
              min={0}
              placeholder={priceCurrency === 'USD' ? '100000' : '150000000'}
              value={maxPriceInput}
              onChange={(e) => setMaxPriceInput(e.target.value)}
              aria-label={isFr ? 'Prix maximum' : 'Maximum price'}
            />
            {!isDrawer && (
              <ZawaButton
                variant="secondary"
                size="sm"
                onClick={() => pushFiltersToUrl({ page: 1 })}
              >
                {isFr ? 'OK' : 'Go'}
              </ZawaButton>
            )}
          </div>
        </div>

        <fieldset className="space-y-2">
          <legend className="text-xs font-semibold uppercase tracking-wider text-muted mb-1">
            {isFr ? 'Statut' : 'Status'}
          </legend>
          {DEFAULT_STATUSES.map((st) => (
            <label key={st} className="flex items-center gap-2.5 text-sm text-ink cursor-pointer">
              <input
                type="checkbox"
                checked={statuses.includes(st)}
                onChange={() => toggleStatus(st)}
                className="w-4 h-4 accent-primary rounded"
              />
              <span>{statusLabels[st]}</span>
            </label>
          ))}
        </fieldset>

        <div>
          <label
            htmlFor={`${idPrefix}-sort`}
            className="block text-xs font-semibold uppercase tracking-wider text-muted mb-1.5"
          >
            {isFr ? 'Trier par' : 'Sort by'}
          </label>
          <select
            id={`${idPrefix}-sort`}
            value={sort}
            onChange={(e) => {
              const val = e.target.value
              setSort(val)
              if (!isDrawer) pushFiltersToUrl({ sort: val, page: 1 })
            }}
            className="w-full min-h-[44px] rounded-[10px] border border-border bg-surface px-3 text-sm text-ink"
          >
            <option value="featured">{isFr ? 'En vedette' : 'Featured first'}</option>
            <option value="newest">{isFr ? 'Plus récents' : 'Newest'}</option>
            <option value="price_asc">{isFr ? 'Prix croissant' : 'Price low to high'}</option>
            <option value="price_desc">{isFr ? 'Prix décroissant' : 'Price high to low'}</option>
          </select>
        </div>

        <div className="pt-2 flex flex-col gap-2">
          {isDrawer && (
            <ZawaButton
              onClick={() => {
                pushFiltersToUrl({ page: 1 })
                setMobileFiltersOpen(false)
              }}
              className="w-full"
            >
              {isFr ? `Appliquer (${initialTotalDocs})` : `Apply (${initialTotalDocs})`}
            </ZawaButton>
          )}
          <button
            type="button"
            onClick={resetFilters}
            className="min-h-[40px] inline-flex items-center justify-center gap-1.5 text-xs font-medium text-muted hover:text-primary cursor-pointer"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            <span>{isFr ? 'Réinitialiser les filtres' : 'Reset filters'}</span>
          </button>
        </div>
      </div>
    )
  }

  const countText = isFr
    ? `${initialTotalDocs} bien${initialTotalDocs === 1 ? '' : 's'}`
    : `${initialTotalDocs} ${initialTotalDocs === 1 ? 'property' : 'properties'}`

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[280px_1fr] gap-8 items-start">
      {/* Desktop sidebar filters */}
      <aside className="hidden lg:block bg-surface border border-border rounded-[16px] p-6 shadow-sm sticky top-24">
        {renderFiltersForm(false)}
      </aside>

      {/* Main content area */}
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 bg-surface border border-border rounded-[14px] px-4 py-3">
          <div className="text-sm font-medium text-ink">{countText}</div>

          <div className="flex items-center gap-2">
            <ZawaButton
              variant="outline"
              size="sm"
              className="lg:hidden"
              onClick={() => setMobileFiltersOpen(true)}
            >
              <SlidersHorizontal className="w-4 h-4" />
              <span>{isFr ? 'Filtres' : 'Filters'}</span>
            </ZawaButton>

            <div className="inline-flex rounded-[10px] border border-border p-1 bg-canvas">
              <button
                type="button"
                onClick={() => setViewMode('grid')}
                aria-pressed={viewMode === 'grid'}
                className={`min-h-[36px] px-3 rounded-[8px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'grid' ? 'bg-primary text-white' : 'text-ink'
                }`}
              >
                <LayoutGrid className="w-4 h-4" />
                <span>{isFr ? 'Grille' : 'Grid'}</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode('map')}
                aria-pressed={viewMode === 'map'}
                className={`min-h-[36px] px-3 rounded-[8px] text-xs font-medium inline-flex items-center gap-1.5 cursor-pointer ${
                  viewMode === 'map' ? 'bg-primary text-white' : 'text-ink'
                }`}
              >
                <MapIcon className="w-4 h-4" />
                <span>{isFr ? 'Carte' : 'Map'}</span>
              </button>
            </div>
          </div>
        </div>

        {initialItems.length === 0 ? (
          <EmptyState
            title={
              isFr
                ? 'Aucun bien ne correspond à ces filtres'
                : 'No properties match these filters'
            }
            description={
              isFr
                ? 'Aucun bien ne correspond à ces filtres. Essayez une plage de prix plus large ou un autre secteur.'
                : 'No properties match these filters. Try a wider price range or another location.'
            }
            actionLabel={isFr ? 'Réinitialiser les filtres' : 'Reset filters'}
            onAction={resetFilters}
          />
        ) : viewMode === 'map' ? (
          <MapView pins={initialMapPins} locale={locale} heightClass="h-[520px]" />
        ) : (
          <>
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {initialItems.map((prop) => (
                <PropertyCard
                  key={String(prop.id)}
                  property={prop}
                  locale={locale}
                  rwfPerUsd={rwfPerUsd}
                />
              ))}
            </div>

            {initialTotalPages > 1 && (
              <div className="flex items-center justify-center gap-2 pt-4">
                <ZawaButton
                  variant="outline"
                  size="sm"
                  disabled={initialPage <= 1}
                  onClick={() => pushFiltersToUrl({ page: initialPage - 1 })}
                >
                  {isFr ? 'Précédent' : 'Previous'}
                </ZawaButton>
                <span className="text-sm text-muted px-3">
                  {isFr
                    ? `Page ${initialPage} sur ${initialTotalPages}`
                    : `Page ${initialPage} of ${initialTotalPages}`}
                </span>
                <ZawaButton
                  variant="outline"
                  size="sm"
                  disabled={initialPage >= initialTotalPages}
                  onClick={() => pushFiltersToUrl({ page: initialPage + 1 })}
                >
                  {isFr ? 'Suivant' : 'Next'}
                </ZawaButton>
              </div>
            )}
          </>
        )}
      </div>

      {/* Mobile Filter Drawer (Section 9.3) */}
      <ZawaModal
        open={mobileFiltersOpen}
        onOpenChange={setMobileFiltersOpen}
        title={isFr ? 'Filtrer les biens' : 'Filter properties'}
        drawer
      >
        {renderFiltersForm(true)}
      </ZawaModal>
    </div>
  )
}
