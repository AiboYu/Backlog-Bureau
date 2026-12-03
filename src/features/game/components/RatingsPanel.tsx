import { formatCount, formatMetacritic } from '@/lib/format'
import type { GameRatings } from '@/hooks/queries/useGameRatings'

interface RatingsPanelProps {
  ratings: GameRatings
}

/** Metacritic + Steam ratings, gracefully handling missing values. */
export function RatingsPanel({ ratings }: RatingsPanelProps) {
  const hasAny = Boolean(
    ratings.metacriticScore || ratings.steamRatingText || ratings.steamRatingPercent,
  )

  return (
    <div className="rounded-md border border-border bg-card p-5">
      <h3 className="font-display text-base font-semibold text-foreground">Ratings on file</h3>

      <dl className="mt-4 space-y-4">
        <div className="flex items-center justify-between gap-3">
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Metacritic
          </dt>
          <dd className="font-mono text-lg font-semibold text-foreground">
            {formatMetacritic(ratings.metacriticScore)}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Steam rating
          </dt>
          <dd className="font-mono text-sm font-semibold text-foreground">
            {ratings.steamRatingText ?? '—'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Positive
          </dt>
          <dd className="font-mono text-sm font-semibold text-foreground">
            {ratings.steamRatingPercent !== undefined ? `${ratings.steamRatingPercent}%` : '—'}
          </dd>
        </div>

        <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
          <dt className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Reviews
          </dt>
          <dd className="font-mono text-sm font-semibold text-foreground">
            {formatCount(ratings.steamRatingCount)}
          </dd>
        </div>
      </dl>

      {!hasAny ? (
        <p className="mt-4 border-t border-border pt-4 font-mono text-[10px] uppercase tracking-[0.15em] text-muted-foreground/70">
          No ratings on file for this case
        </p>
      ) : null}
    </div>
  )
}
