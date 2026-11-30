import { SearchX, WifiOff } from 'lucide-react'
import { BureauButton } from '@/components/bureau/BureauButton'
import { GameCard } from '@/components/bureau/GameCard'
import { Redacted } from '@/components/bureau/Redacted'

/** A unified card payload built from either search or deal results. */
export interface DiscoverCard {
  gameID: string
  title: string
  thumb?: string
  price: number
  savingsPercent?: number
  metacriticScore?: number
  isOnSale?: boolean
}

interface DiscoverResultsProps {
  status: 'loading' | 'error' | 'success'
  cards: DiscoverCard[]
  mode: 'search' | 'browse'
  onRetry: () => void
}

function SkeletonCard() {
  return (
    <div className="rounded-md border border-border bg-card">
      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <div className="redacted h-3 w-28" />
        <div className="redacted h-5 w-16" />
      </div>
      <div className="aspect-[16/9] border-b border-border bg-muted" />
      <div className="p-4">
        <Redacted lines={2} />
        <div className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
          <Redacted lines={1} />
          <Redacted lines={1} />
          <Redacted lines={1} />
        </div>
      </div>
    </div>
  )
}

/** Results grid with loading, error, and empty states. */
export function DiscoverResults({ status, cards, mode, onRetry }: DiscoverResultsProps) {
  if (status === 'loading') {
    return (
      <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3" aria-label="Loading cases">
        {Array.from({ length: 6 }).map((_, i) => (
          <SkeletonCard key={i} />
        ))}
      </div>
    )
  }

  if (status === 'error') {
    return (
      <div className="mt-10 flex flex-col items-center rounded-md border border-destructive/30 bg-card p-10 text-center">
        <WifiOff className="h-8 w-8 text-destructive" aria-hidden />
        <h3 className="mt-4 font-display text-lg font-semibold text-foreground">Signal lost</h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          The bureau could not reach the CheapShark catalog. Verify your connection and retry.
        </p>
        <BureauButton className="mt-6" onClick={onRetry}>
          Retry
        </BureauButton>
      </div>
    )
  }

  if (cards.length === 0) {
    return (
      <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-10 text-center">
        <SearchX className="h-8 w-8 text-muted-foreground" aria-hidden />
        <h3 className="mt-4 font-display text-lg font-semibold text-foreground">
          {mode === 'search' ? 'No cases match' : 'No cases on file'}
        </h3>
        <p className="mt-2 max-w-sm text-sm text-muted-foreground">
          {mode === 'search'
            ? 'No games matched that title. Try a different search term.'
            : 'No deals match the current filters. Loosen a filter to surface more cases.'}
        </p>
      </div>
    )
  }

  return (
    <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
      {cards.map((card, i) => (
        <GameCard key={card.gameID} index={i} {...card} />
      ))}
    </div>
  )
}
