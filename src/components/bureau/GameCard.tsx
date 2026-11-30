import { motion } from 'motion/react'
import { ArrowUpRight } from 'lucide-react'
import { Link } from 'react-router'
import { formatMetacritic, formatPrice, formatSavings } from '@/lib/format'
import { cn } from '@/lib/utils'
import type { StampStatus } from '@/types/domain'
import { FileNumber } from './FileNumber'
import { StampBadge } from './StampBadge'

export interface GameCardProps {
  gameID: string
  title: string
  /** Optional evidence thumbnail; a styled placeholder is shown when absent. */
  thumb?: string
  /** Current cheapest price (USD). */
  price: number
  /** Whole-percent discount; `0`/`undefined` renders as "—". */
  savingsPercent?: number
  /** Metacritic score; `0`/`undefined` renders as "N/A". */
  metacriticScore?: number
  /** Whether a sale is active; inferred from `savingsPercent` when omitted. */
  isOnSale?: boolean
  index?: number
  className?: string
}

function deriveStatus(props: GameCardProps): StampStatus {
  if (props.isOnSale ?? (props.savingsPercent ?? 0) > 0) return 'on-sale'
  return 'verified'
}

/** A linked "case file" card for a real game, opening the dossier on click. */
export function GameCard({ index = 0, className, ...props }: GameCardProps) {
  const status = deriveStatus(props)
  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.45, delay: index * 0.06, ease: 'easeOut' }}
      className={className}
    >
      <Link
        to={`/game/${props.gameID}`}
        className="group relative flex h-full flex-col overflow-hidden rounded-md border border-border bg-card transition-colors hover:border-primary/40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <span aria-hidden className="corner-bracket left-0 top-0 border-l border-t" />
        <span aria-hidden className="corner-bracket right-0 top-0 border-r border-t" />
        <span aria-hidden className="corner-bracket bottom-0 left-0 border-b border-l" />
        <span aria-hidden className="corner-bracket bottom-0 right-0 border-b border-r" />

        <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
          <FileNumber id={props.gameID} />
          <StampBadge status={status} />
        </div>

        <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-card">
          {props.thumb ? (
            <img
              src={props.thumb}
              alt={`${props.title} evidence`}
              className="h-full w-full object-cover"
            />
          ) : (
            <>
              <div className="absolute inset-0 bg-gradient-to-br from-muted to-card" />
              <div className="absolute inset-0 bg-grid-faint opacity-50" />
              <div className="absolute inset-0 bg-scanlines" />
              <span className="absolute inset-0 grid place-items-center font-display text-6xl font-bold text-foreground/10">
                {props.title.charAt(0)}
              </span>
            </>
          )}
          <span className="absolute left-2 top-2 bg-background/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
            Case Photo
          </span>
        </div>

        <div className="flex flex-1 flex-col p-4">
          <h3 className="font-display text-base font-semibold leading-snug text-foreground">
            {props.title}
          </h3>

          <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                Price
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                {formatPrice(props.price)}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                Savings
              </dt>
              <dd
                className={cn(
                  'mt-1 font-mono text-sm font-semibold',
                  (props.savingsPercent ?? 0) > 0 ? 'text-secondary' : 'text-muted-foreground',
                )}
              >
                {(props.savingsPercent ?? 0) > 0 ? formatSavings(props.savingsPercent!) : '—'}
              </dd>
            </div>
            <div>
              <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
                Critic
              </dt>
              <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
                {formatMetacritic(props.metacriticScore)}
              </dd>
            </div>
          </dl>
        </div>

        <div className="flex items-center justify-between border-t border-border px-4 py-3">
          <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground transition-colors group-hover:text-primary">
            Open dossier
          </span>
          <ArrowUpRight
            aria-hidden
            className="h-4 w-4 text-muted-foreground transition-colors group-hover:text-primary"
          />
        </div>
      </Link>
    </motion.article>
  )
}
