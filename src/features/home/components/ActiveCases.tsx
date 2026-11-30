import { BureauButton } from '@/components/bureau/BureauButton'
import { GameCard } from '@/components/bureau/GameCard'
import { Redacted } from '@/components/bureau/Redacted'
import { SectionHeading } from '@/components/bureau/SectionHeading'
import { useDeals } from '@/hooks/queries'
import { dedupeDealsByGame } from '@/lib/deals'

/** Highest-rated live deals, deduplicated into one card per game. */
export function ActiveCases() {
  const dealsQuery = useDeals({ sortBy: 'Deal Rating', desc: true, pageSize: 24 })
  const cards = dedupeDealsByGame(dealsQuery.data ?? []).slice(0, 6)

  return (
    <section>
      <SectionHeading
        eyebrow="Active Case Files"
        title="Cases under review"
        description="The highest-rated live deals the bureau is tracking right now."
      />

      {dealsQuery.isPending ? (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <div key={i} className="rounded-md border border-border bg-card p-4">
              <div className="aspect-[16/9] rounded-[2px] bg-muted" />
              <Redacted lines={2} className="mt-4" />
            </div>
          ))}
        </div>
      ) : dealsQuery.isError ? (
        <div className="mt-10 flex flex-col items-center rounded-md border border-border bg-card p-8 text-center">
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            Signal lost — live cases unavailable
          </p>
          <BureauButton
            variant="outline"
            size="sm"
            className="mt-4"
            onClick={() => dealsQuery.refetch()}
          >
            Retry
          </BureauButton>
        </div>
      ) : cards.length === 0 ? (
        <p className="mt-10 font-mono text-sm uppercase tracking-[0.2em] text-muted-foreground">
          No active cases on file.
        </p>
      ) : (
        <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {cards.map((deal, i) => (
            <GameCard
              key={deal.gameID}
              index={i}
              gameID={deal.gameID}
              title={deal.title}
              thumb={deal.thumb}
              price={deal.salePrice}
              savingsPercent={deal.savingsPercent}
              metacriticScore={deal.metacriticScore}
              isOnSale={deal.isOnSale}
            />
          ))}
        </div>
      )}
    </section>
  )
}
