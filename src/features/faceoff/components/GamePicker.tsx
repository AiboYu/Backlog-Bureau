import { useState } from 'react'
import { Search, X } from 'lucide-react'
import { Input } from '@/components/ui/input'
import { useDebouncedValue } from '@/hooks/useDebouncedValue'
import { useGameSearch } from '@/hooks/queries'
import { formatPrice } from '@/lib/format'
import type { GameSearchResult } from '@/types/cheapshark'

interface GamePickerProps {
  label: string
  selected: GameSearchResult | null
  onSelect: (result: GameSearchResult) => void
  onClear: () => void
  /** Prevent picking the same game as the other slot. */
  disabledGameId?: string
}

/** Search-and-select control for a face-off slot. */
export function GamePicker({ label, selected, onSelect, onClear, disabledGameId }: GamePickerProps) {
  const [query, setQuery] = useState('')
  const debouncedQuery = useDebouncedValue(query, 350).trim()
  const searchQuery = useGameSearch(debouncedQuery)

  if (selected) {
    return (
      <div className="flex items-center gap-3 rounded-md border border-primary/30 bg-primary/5 p-3">
        <div className="h-12 w-20 shrink-0 overflow-hidden rounded-[3px] border border-border bg-muted">
          {selected.thumb ? (
            <img
              src={selected.thumb}
              alt={`${selected.title} evidence`}
              className="h-full w-full object-cover"
            />
          ) : (
            <span className="grid h-full w-full place-items-center font-display text-lg font-bold text-foreground/10">
              {selected.title.charAt(0)}
            </span>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate font-display text-sm font-semibold text-foreground">
            {selected.title}
          </p>
          <p className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
            {formatPrice(selected.cheapest)} listed
          </p>
        </div>
        <button
          type="button"
          onClick={onClear}
          aria-label={`Clear ${label} selection`}
          className="grid h-8 w-8 shrink-0 place-items-center rounded-[3px] border border-border text-muted-foreground transition-colors hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <X className="h-4 w-4" aria-hidden />
        </button>
      </div>
    )
  }

  const results = (searchQuery.data ?? []).filter((r) => r.gameID !== disabledGameId)

  return (
    <div>
      <div className="relative">
        <Search
          aria-hidden
          className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground"
        />
        <Input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={`Search for ${label}…`}
          aria-label={`Search for a game to assign to ${label}`}
          className="pl-9"
        />
      </div>

      {debouncedQuery && (
        <div className="mt-2 overflow-hidden rounded-md border border-border bg-card">
          {searchQuery.isPending ? (
            <div className="p-4">
              <div className="redacted h-3 w-2/3" />
              <div className="redacted mt-2 h-3 w-1/2" />
            </div>
          ) : results.length === 0 ? (
            <p className="p-4 font-mono text-[11px] uppercase tracking-[0.15em] text-muted-foreground">
              No matches — try another title
            </p>
          ) : (
            <ul role="listbox" aria-label={`Search results for ${label}`}>
              {results.slice(0, 6).map((r) => (
                <li key={r.gameID}>
                  <button
                    type="button"
                    role="option"
                    aria-selected="false"
                    onClick={() => {
                      onSelect(r)
                      setQuery('')
                    }}
                    className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-muted/60 focus-visible:outline-none focus-visible:bg-muted/60"
                  >
                    <div className="h-9 w-14 shrink-0 overflow-hidden rounded-[2px] border border-border bg-muted">
                      {r.thumb ? (
                        <img
                          src={r.thumb}
                          alt=""
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="grid h-full w-full place-items-center font-display text-sm font-bold text-foreground/10">
                          {r.title.charAt(0)}
                        </span>
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-medium text-foreground">{r.title}</p>
                      <p className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground">
                        {formatPrice(r.cheapest)}
                      </p>
                    </div>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
