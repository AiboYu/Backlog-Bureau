import { useCallback, useMemo } from 'react'
import { Link, useParams } from 'react-router'
import { ArrowLeft, ExternalLink, WifiOff } from 'lucide-react'
import { BureauButton } from '@/components/bureau/BureauButton'
import { FileNumber } from '@/components/bureau/FileNumber'
import { Redacted } from '@/components/bureau/Redacted'
import { StampBadge } from '@/components/bureau/StampBadge'
import { useGame, useGameRatings, useStores } from '@/hooks/queries'
import { buildDealRedirectUrl } from '@/services/api/cheapshark'
import { formatDate, formatMetacritic, formatPrice, formatSavings } from '@/lib/format'
import { PriceComparisonChart } from '../components/PriceComparisonChart'
import { RatingsPanel } from '../components/RatingsPanel'
import { StatCard } from '../components/StatCard'
import { StoreComparisonTable } from '../components/StoreComparisonTable'
import { SurveillanceControl } from '@/features/watchlist/components/SurveillanceControl'

function DossierSkeleton() {
  return (
    <div>
      <div className="rounded-lg border border-border bg-card p-6 sm:p-8">
        <div className="redacted h-3 w-24" />
        <Redacted lines={1} className="mt-5 w-2/3" />
        <div className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-md border border-border bg-card p-4">
              <Redacted lines={1} />
              <Redacted lines={1} className="mt-3" />
            </div>
          ))}
        </div>
      </div>
      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <div className="rounded-md border border-border bg-card p-5">
            <Redacted lines={6} />
          </div>
        </div>
        <Redacted lines={5} />
      </div>
    </div>
  )
}

function DossierError({ onRetry }: { onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center rounded-lg border border-destructive/30 bg-card p-12 text-center">
      <WifiOff className="h-8 w-8 text-destructive" aria-hidden />
      <h2 className="mt-4 font-display text-xl font-semibold text-foreground">Signal lost</h2>
      <p className="mt-2 max-w-sm text-sm text-muted-foreground">
        The bureau could not open this case file. Verify your connection and retry.
      </p>
      <BureauButton className="mt-6" onClick={onRetry}>
        Retry
      </BureauButton>
    </div>
  )
}

export function GameDossierPage() {
  const { id } = useParams()
  const gameQuery = useGame(id)
  const storesQuery = useStores()
  const ratingsQuery = useGameRatings(id, gameQuery.data?.info.title)

  const storeMap = useMemo(
    () => new Map((storesQuery.data ?? []).map((s) => [s.storeID, s.storeName])),
    [storesQuery.data],
  )
  const storeName = useCallback(
    (storeID: string) => storeMap.get(storeID) ?? `Store ${storeID}`,
    [storeMap],
  )

  if (gameQuery.isPending) return <DossierSkeleton />
  if (gameQuery.isError || !gameQuery.data)
    return <DossierError onRetry={() => gameQuery.refetch()} />

  const detail = gameQuery.data
  const ratings = ratingsQuery.data ?? {}

  const deals = detail.deals
  const prices = deals.map((d) => d.price)
  const currentBest = prices.length > 0 ? Math.min(...prices) : undefined
  const bestSavings = deals.reduce((max, d) => Math.max(max, d.savingsPercent), 0)
  const bestDeal =
    currentBest !== undefined ? deals.find((d) => d.price === currentBest) : undefined
  const onSale = bestSavings > 0
  const historicalLow = detail.cheapestPriceEver.price

  return (
    <div>
      <Link
        to="/discover"
        className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden />
        Back to cases
      </Link>

      <header className="relative mt-5 overflow-hidden rounded-lg border border-border bg-card p-6 sm:p-8">
        <div className="absolute inset-0 bg-grid opacity-40" aria-hidden />
        <div className="absolute inset-0 bg-scanlines" aria-hidden />
        <div className="relative flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
          <div className="min-w-0">
            <FileNumber id={id ?? ''} className="text-primary" />
            <h1 className="mt-3 font-display text-3xl font-bold leading-tight tracking-tight text-foreground md:text-4xl">
              {detail.info.title}
            </h1>
            <p className="mt-2 font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
              Case dossier · {deals.length} storefront{deals.length === 1 ? '' : 's'} tracked
            </p>
            <div className="mt-4">
              <StampBadge status={onSale ? 'on-sale' : 'verified'} />
            </div>
          </div>

          {detail.info.thumb ? (
            <div className="relative shrink-0 overflow-hidden rounded-[3px] border border-border">
              <img
                src={detail.info.thumb}
                alt={`${detail.info.title} evidence`}
                className="h-auto w-64 object-cover"
              />
              <span className="absolute left-2 top-2 bg-background/70 px-1.5 py-0.5 font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
                Case Photo
              </span>
            </div>
          ) : null}
        </div>
      </header>

      <dl className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
        <StatCard
          label="Current best"
          value={currentBest !== undefined ? formatPrice(currentBest) : '—'}
          tone="primary"
        />
        <StatCard
          label="Historical low"
          value={formatPrice(historicalLow)}
          hint={formatDate(detail.cheapestPriceEver.date)}
          tone="secondary"
        />
        <StatCard
          label="Best savings"
          value={bestSavings > 0 ? formatSavings(bestSavings) : '—'}
          tone={bestSavings > 0 ? 'secondary' : 'default'}
        />
        <StatCard label="Storefronts" value={deals.length} />
        <StatCard label="Critic" value={formatMetacritic(ratings.metacriticScore)} />
        <StatCard label="Steam" value={ratings.steamRatingText ?? '—'} />
      </dl>

      <div className="mt-6 grid gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <PriceComparisonChart deals={deals} storeName={storeName} cheapestEver={historicalLow} />
          <StoreComparisonTable deals={deals} storeName={storeName} />
        </div>
        <div className="min-w-0 space-y-6">
          <SurveillanceControl
            gameID={id ?? ''}
            title={detail.info.title}
            thumb={detail.info.thumb}
          />
          <RatingsPanel ratings={ratings} />
        </div>
      </div>

      {bestDeal ? (
        <section className="mt-6 flex flex-col items-center justify-between gap-4 rounded-md border border-border bg-card p-6 sm:flex-row">
          <div>
            <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Lowest current offer
            </p>
            <p className="mt-1 font-display text-lg font-semibold text-foreground">
              {formatPrice(bestDeal.price)} at {storeName(bestDeal.storeID)}
            </p>
          </div>
          <a
            href={buildDealRedirectUrl(bestDeal.dealID)}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex h-12 select-none items-center justify-center gap-2 rounded-[3px] bg-primary px-7 font-mono text-xs font-semibold uppercase tracking-[0.15em] text-primary-foreground shadow-[0_0_24px_-8px_var(--primary)] transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
          >
            Open storefront
            <ExternalLink className="h-4 w-4" aria-hidden />
          </a>
        </section>
      ) : null}
    </div>
  )
}
