import { motion } from 'motion/react'
import { ExternalLink, Trash2 } from 'lucide-react'
import { Link } from 'react-router'
import { FileNumber } from '@/components/bureau/FileNumber'
import { StampBadge } from '@/components/bureau/StampBadge'
import { formatPrice, formatSavings } from '@/lib/format'
import type { GameDetail } from '@/types/cheapshark'
import type { WatchlistItem } from '@/types/domain'
import { cn } from '@/lib/utils'
import { TargetPriceInput } from './TargetPriceInput'

interface WatchlistRowProps {
  item: WatchlistItem
  detail?: GameDetail
  status: 'loading' | 'error' | 'success'
  onRemove: () => void
  onSetTarget: (price: number | undefined) => void
  index?: number
}

type TargetStatus = 'none' | 'met' | 'pending'

function resolveTargetStatus(item: WatchlistItem, currentBest?: number): TargetStatus {
  if (item.targetPrice === undefined) return 'none'
  if (currentBest === undefined) return 'pending'
  return currentBest <= item.targetPrice ? 'met' : 'pending'
}

/** A single surveillance ledger row: current price, target, and controls. */
export function WatchlistRow({
  item,
  detail,
  status,
  onRemove,
  onSetTarget,
  index = 0,
}: WatchlistRowProps) {
  const prices = detail?.deals.map((d) => d.price) ?? []
  const currentBest = prices.length > 0 ? Math.min(...prices) : undefined
  const bestSavings = detail?.deals.reduce((max, d) => Math.max(max, d.savingsPercent), 0) ?? 0
  const historicalLow = detail?.cheapestPriceEver.price

  const targetStatus = resolveTargetStatus(item, currentBest)

  return (
    <motion.li
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.04 }}
      className="rounded-md border border-border bg-card p-4 sm:p-5"
    >
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
        <div className="flex min-w-0 flex-1 items-center gap-4">
          <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded-[3px] border border-border bg-muted">
            {item.thumb ? (
              <img
                src={item.thumb}
                alt={`${item.title} evidence`}
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="absolute inset-0 grid place-items-center font-display text-xl font-bold text-foreground/10">
                {item.title.charAt(0)}
              </span>
            )}
          </div>

          <div className="min-w-0">
            <FileNumber id={item.gameID} />
            <Link
              to={`/game/${item.gameID}`}
              className="mt-1 block truncate font-display text-base font-semibold text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              {item.title}
            </Link>
          </div>
        </div>

        <div className="grid flex-shrink-0 grid-cols-3 gap-4 sm:gap-6">
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Current
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-primary">
              {status === 'loading' ? (
                <span className="redacted inline-block h-3 w-12" aria-hidden />
              ) : status === 'error' ? (
                <span className="text-muted-foreground">—</span>
              ) : currentBest !== undefined ? (
                formatPrice(currentBest)
              ) : (
                <span className="text-muted-foreground">—</span>
              )}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Lowest
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
              {status === 'success' && historicalLow !== undefined ? formatPrice(historicalLow) : '—'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Savings
            </dt>
            <dd
              className={cn(
                'mt-1 font-mono text-sm font-semibold',
                bestSavings > 0 ? 'text-secondary' : 'text-muted-foreground',
              )}
            >
              {status === 'success' && bestSavings > 0 ? formatSavings(bestSavings) : '—'}
            </dd>
          </div>
        </div>
      </div>

      <div className="mt-4 flex flex-col gap-3 border-t border-border pt-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
            Target
          </span>
          <TargetPriceInput
            value={item.targetPrice}
            onCommit={onSetTarget}
            ariaLabel={`Target price for ${item.title}`}
          />
          {targetStatus === 'met' ? (
            <StampBadge status="verified" label="Target met" />
          ) : targetStatus === 'pending' ? (
            <StampBadge status="on-sale" label="Target pending" />
          ) : (
            <span className="font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/60">
              No target set
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          <Link
            to={`/game/${item.gameID}`}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            Dossier
            <ExternalLink className="h-3 w-3" aria-hidden />
          </Link>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${item.title} from surveillance`}
            className="inline-flex items-center gap-1.5 rounded-[3px] border border-border px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground transition-colors hover:border-destructive/50 hover:text-destructive focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <Trash2 className="h-3 w-3" aria-hidden />
            Remove
          </button>
        </div>
      </div>
    </motion.li>
  )
}
