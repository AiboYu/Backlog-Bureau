import type { ReactNode } from 'react'
import { ArrowDownNarrowWide, ArrowUpNarrowWide, Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { Select } from '@/components/ui/select'
import type { DealSort } from '@/services/api/cheapshark'
import type { Store } from '@/types/cheapshark'
import { cn } from '@/lib/utils'

export interface DiscoverState {
  query: string
  /** Max-price preset as a string ("", "5", "10", …). */
  maxPrice: string
  onSaleOnly: boolean
  /** Storefront id, or "" for all. */
  storeId: string
  /** Minimum Metacritic preset as a string ("", "70", …). */
  minMetacritic: string
  sortBy: DealSort
  sortDesc: boolean
}

interface DiscoverFiltersProps {
  value: DiscoverState
  onChange: (patch: Partial<DiscoverState>) => void
  stores: Store[]
  /** When false (title search active), the filter/sort toolbar is hidden. */
  browseMode: boolean
}

const SORT_OPTIONS: DealSort[] = [
  'Deal Rating',
  'Savings',
  'Price',
  'Metacritic',
  'Reviews',
  'Title',
  'Release Date',
  'Recent',
]

const PRICE_OPTIONS = [
  { value: '', label: 'Any price' },
  { value: '5', label: '≤ $5' },
  { value: '10', label: '≤ $10' },
  { value: '20', label: '≤ $20' },
  { value: '30', label: '≤ $30' },
  { value: '50', label: '≤ $50' },
]

const METACRITIC_OPTIONS = [
  { value: '', label: 'Any score' },
  { value: '70', label: '70+' },
  { value: '75', label: '75+' },
  { value: '80', label: '80+' },
  { value: '85', label: '85+' },
  { value: '90', label: '90+' },
]

function FieldLabel({ htmlFor, children }: { htmlFor: string; children: ReactNode }) {
  return (
    <label
      htmlFor={htmlFor}
      className="mb-1.5 block font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground"
    >
      {children}
    </label>
  )
}

/** Search + (when browsing) filter/sort controls for "Open a Case". */
export function DiscoverFilters({ value, onChange, stores, browseMode }: DiscoverFiltersProps) {
  const activeStores = stores.filter((s) => s.isActive).sort((a, b) => a.storeName.localeCompare(b.storeName))

  return (
    <div className="mt-8 space-y-5">
      {/* Title search */}
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          id="discover-search"
          value={value.query}
          onChange={(e) => onChange({ query: e.target.value })}
          placeholder="Search the catalog by title…"
          aria-label="Search the catalog by title"
          className="h-12 pl-9 pr-10"
        />
        {value.query ? (
          <button
            type="button"
            onClick={() => onChange({ query: '' })}
            aria-label="Clear search"
            className="absolute right-2 top-1/2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-[3px] text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <X className="h-4 w-4" aria-hidden />
          </button>
        ) : null}
      </div>

      {browseMode ? (
        <div className="rounded-md border border-border bg-card p-4 sm:p-5">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div>
              <FieldLabel htmlFor="filter-max-price">Max price</FieldLabel>
              <Select
                id="filter-max-price"
                value={value.maxPrice}
                onChange={(e) => onChange({ maxPrice: e.target.value })}
              >
                {PRICE_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <FieldLabel htmlFor="filter-store">Storefront</FieldLabel>
              <Select
                id="filter-store"
                value={value.storeId}
                onChange={(e) => onChange({ storeId: e.target.value })}
              >
                <option value="">All storefronts</option>
                {activeStores.map((s) => (
                  <option key={s.storeID} value={s.storeID}>
                    {s.storeName}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <FieldLabel htmlFor="filter-metacritic">Min. Metacritic</FieldLabel>
              <Select
                id="filter-metacritic"
                value={value.minMetacritic}
                onChange={(e) => onChange({ minMetacritic: e.target.value })}
              >
                {METACRITIC_OPTIONS.map((o) => (
                  <option key={o.value} value={o.value}>
                    {o.label}
                  </option>
                ))}
              </Select>
            </div>

            <div>
              <FieldLabel htmlFor="filter-sort">Sort by</FieldLabel>
              <Select
                id="filter-sort"
                value={value.sortBy}
                onChange={(e) => onChange({ sortBy: e.target.value as DealSort })}
              >
                {SORT_OPTIONS.map((o) => (
                  <option key={o} value={o}>
                    {o}
                  </option>
                ))}
              </Select>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-border pt-4">
            <label className="inline-flex cursor-pointer items-center gap-2 text-sm text-foreground">
              <input
                type="checkbox"
                checked={value.onSaleOnly}
                onChange={(e) => onChange({ onSaleOnly: e.target.checked })}
                className="h-4 w-4 rounded-[3px] border-input bg-input/30 accent-primary"
              />
              On sale only
            </label>

            <button
              type="button"
              onClick={() => onChange({ sortDesc: !value.sortDesc })}
              aria-pressed={value.sortDesc}
              className={cn(
                'inline-flex items-center gap-2 rounded-[3px] border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring',
                value.sortDesc
                  ? 'border-primary/40 text-primary'
                  : 'text-muted-foreground hover:text-foreground',
              )}
            >
              {value.sortDesc ? (
                <ArrowDownNarrowWide className="h-4 w-4" aria-hidden />
              ) : (
                <ArrowUpNarrowWide className="h-4 w-4" aria-hidden />
              )}
              {value.sortDesc ? 'Descending' : 'Ascending'}
            </button>
          </div>
        </div>
      ) : (
        <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Searching by title · clear the field to browse filtered deals
        </p>
      )}
    </div>
  )
}
