import { motion } from 'motion/react'
import { ArrowUpRight, ExternalLink } from 'lucide-react'
import { Link } from 'react-router'
import { FileNumber } from '@/components/bureau/FileNumber'
import { StampBadge } from '@/components/bureau/StampBadge'
import { buildDealRedirectUrl } from '@/services/api/cheapshark'
import { formatMetacritic, formatPrice, formatSavings } from '@/lib/format'
import type { Deal } from '@/types/cheapshark'
import type { StampStatus } from '@/types/domain'
import { cn } from '@/lib/utils'

interface DealCardProps {
  deal: Deal
  /** Resolved storefront name for the deal's `storeID`. */
  storeName: string
  index?: number
}

/** Rank the deal so the most attractive discounts are visually flagged. */
function deriveBadge(deal: Deal): { status: StampStatus; label: string } {
  if (deal.savingsPercent >= 75) return { status: 'flag', label: 'Deep cut' }
  if (deal.dealRating >= 9.5) return { status: 'verified', label: 'Prime' }
  if (deal.isOnSale) return { status: 'on-sale', label: 'On sale' }
  return { status: 'surveillance', label: 'Listed' }
}

/** A single live-deal row, linking through to the game dossier and storefront. */
export function DealCard({ deal, storeName, index = 0 }: DealCardProps) {
  const badge = deriveBadge(deal)
  const highlight = deal.savingsPercent >= 75

  return (
    <motion.article
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-40px' }}
      transition={{ duration: 0.4, delay: index * 0.05, ease: 'easeOut' }}
      className={cn(
        'group relative flex flex-col overflow-hidden rounded-md border bg-card transition-colors hover:border-primary/40',
        highlight ? 'border-secondary/40' : 'border-border',
      )}
    >
      <span aria-hidden className="corner-bracket left-0 top-0 border-l border-t" />
      <span aria-hidden className="corner-bracket right-0 top-0 border-r border-t" />

      <div className="flex items-center justify-between gap-2 border-b border-border px-4 py-3">
        <FileNumber id={deal.gameID} />
        <StampBadge status={badge.status} label={badge.label} />
      </div>

      <div className="relative aspect-[16/9] overflow-hidden border-b border-border bg-card">
        {deal.thumb ? (
          <img
            src={deal.thumb}
            alt={`${deal.title} evidence`}
            className="h-full w-full object-cover"
          />
        ) : (
          <span className="absolute inset-0 grid place-items-center bg-gradient-to-br from-muted to-card font-display text-5xl font-bold text-foreground/10">
            {deal.title.charAt(0)}
          </span>
        )}
        <span className="absolute left-2 top-2 bg-background/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
          {storeName}
        </span>
      </div>

      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-semibold leading-snug">
          <Link
            to={`/game/${deal.gameID}`}
            className="text-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            {deal.title}
          </Link>
        </h3>

        <div className="mt-3 flex items-baseline gap-2">
          <span
            className={cn(
              'font-mono text-xl font-semibold',
              highlight ? 'text-secondary' : 'text-primary',
            )}
          >
            {formatPrice(deal.salePrice)}
          </span>
          {deal.isOnSale && deal.normalPrice > deal.salePrice ? (
            <span className="font-mono text-xs text-muted-foreground line-through">
              {formatPrice(deal.normalPrice)}
            </span>
          ) : null}
        </div>

        <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-border pt-4">
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Savings
            </dt>
            <dd
              className={cn(
                'mt-1 font-mono text-sm font-semibold',
                deal.savingsPercent > 0 ? 'text-secondary' : 'text-muted-foreground',
              )}
            >
              {deal.savingsPercent > 0 ? formatSavings(deal.savingsPercent) : '—'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Deal
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
              {deal.dealRating > 0 ? deal.dealRating.toFixed(1) : '—'}
            </dd>
          </div>
          <div>
            <dt className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
              Critic
            </dt>
            <dd className="mt-1 font-mono text-sm font-semibold text-foreground">
              {formatMetacritic(deal.metacriticScore)}
            </dd>
          </div>
        </dl>
      </div>

      <div className="flex items-center gap-2 border-t border-border p-3">
        <Link
          to={`/game/${deal.gameID}`}
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[3px] border border-border px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Dossier
          <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
        </Link>
        <a
          href={buildDealRedirectUrl(deal.dealID)}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-[3px] bg-primary px-3 py-2 font-mono text-[10px] uppercase tracking-[0.15em] text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        >
          Buy
          <ExternalLink className="h-3.5 w-3.5" aria-hidden />
        </a>
      </div>
    </motion.article>
  )
}
