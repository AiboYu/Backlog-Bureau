import { Eye, EyeOff } from 'lucide-react'
import { BureauButton } from '@/components/bureau/BureauButton'
import { StampBadge } from '@/components/bureau/StampBadge'
import { cn } from '@/lib/utils'
import { useWatchlist } from '../context'
import { TargetPriceInput } from './TargetPriceInput'

interface SurveillanceControlProps {
  gameID: string
  title: string
  thumb?: string
  className?: string
}

/**
 * Add/remove a game from surveillance, plus an inline price-target editor.
 * Lives on the dossier page and stays in sync with the watchlist page via the
 * shared `WatchlistProvider`.
 */
export function SurveillanceControl({ gameID, title, thumb, className }: SurveillanceControlProps) {
  const { items, add, remove, setTargetPrice, has } = useWatchlist()
  const watched = has(gameID)
  const item = items.find((i) => i.gameID === gameID)

  if (!watched) {
    return (
      <BureauButton
        className={className}
        onClick={() => add({ gameID, title, thumb, addedAt: Date.now() })}
      >
        <Eye className="h-4 w-4" aria-hidden />
        Add to surveillance
      </BureauButton>
    )
  }

  return (
    <div
      className={cn(
        'rounded-md border border-primary/30 bg-primary/5 p-4',
        className,
      )}
    >
      <div className="flex items-center justify-between gap-3">
        <StampBadge status="surveillance" label="Under surveillance" />
        <button
          type="button"
          onClick={() => remove(gameID)}
          aria-label={`Remove ${title} from surveillance`}
          className="inline-flex items-center gap-1.5 rounded-[3px] border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          <EyeOff className="h-3.5 w-3.5" aria-hidden />
          Remove
        </button>
      </div>

      <div className="mt-4 flex items-center justify-between gap-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          Target price
        </span>
        <TargetPriceInput
          value={item?.targetPrice}
          onCommit={(price) => setTargetPrice(gameID, price)}
          ariaLabel={`Target price for ${title}`}
        />
      </div>
      <p className="mt-3 font-mono text-[10px] uppercase tracking-[0.12em] text-muted-foreground/70">
        Flagged when the best price drops to or below target
      </p>
    </div>
  )
}
