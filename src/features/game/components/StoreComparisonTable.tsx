import { useMemo } from 'react'
import { ExternalLink } from 'lucide-react'
import { buildDealRedirectUrl } from '@/services/api/cheapshark'
import { formatPrice, formatSavings } from '@/lib/format'
import type { GameDeal } from '@/types/cheapshark'
import { cn } from '@/lib/utils'

interface StoreComparisonTableProps {
  deals: GameDeal[]
  /** Resolve a storefront name from a storeID. */
  storeName: (storeID: string) => string
}

/** Per-store current prices with a deep-link to purchase each deal. */
export function StoreComparisonTable({ deals, storeName }: StoreComparisonTableProps) {
  const sorted = useMemo(() => [...deals].sort((a, b) => a.price - b.price), [deals])

  return (
    <div className="overflow-hidden rounded-md border border-border bg-card">
      <div className="flex items-baseline justify-between border-b border-border px-4 py-3">
        <h3 className="font-display text-base font-semibold text-foreground">Storefront prices</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          {sorted.length} tracked
        </span>
      </div>
      <div className="relative overflow-x-auto">
        <table className="w-full min-w-[480px] text-left">
          <thead>
            <tr className="border-b border-border font-mono text-[9px] uppercase tracking-[0.2em] text-muted-foreground">
              <th scope="col" className="px-4 py-2.5 font-medium">
                Storefront
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Price
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Retail
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                Savings
              </th>
              <th scope="col" className="px-4 py-2.5 font-medium">
                <span className="sr-only">Purchase</span>
              </th>
            </tr>
          </thead>
          <tbody>
            {sorted.map((deal) => {
              const isCheapest = deal.price === sorted[0]?.price
              return (
                <tr
                  key={deal.dealID}
                  className="border-b border-border/60 transition-colors last:border-b-0 hover:bg-muted/40"
                >
                  <td className="px-4 py-3">
                    <span className="flex items-center gap-2 text-sm text-foreground">
                      {isCheapest ? (
                        <span
                          className="inline-block h-1.5 w-1.5 rounded-full bg-primary"
                          aria-hidden
                        />
                      ) : (
                        <span className="inline-block h-1.5 w-1.5" aria-hidden />
                      )}
                      {storeName(deal.storeID)}
                    </span>
                  </td>
                  <td
                    className={cn(
                      'px-4 py-3 font-mono text-sm font-semibold',
                      isCheapest ? 'text-primary' : 'text-foreground',
                    )}
                  >
                    {formatPrice(deal.price)}
                  </td>
                  <td className="px-4 py-3 font-mono text-sm text-muted-foreground line-through">
                    {formatPrice(deal.retailPrice)}
                  </td>
                  <td
                    className={cn(
                      'px-4 py-3 font-mono text-sm',
                      deal.savingsPercent > 0 ? 'text-secondary' : 'text-muted-foreground',
                    )}
                  >
                    {deal.savingsPercent > 0 ? formatSavings(deal.savingsPercent) : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <a
                      href={buildDealRedirectUrl(deal.dealID)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 rounded-[3px] border border-border px-2.5 py-1 font-mono text-[10px] uppercase tracking-[0.15em] text-foreground transition-colors hover:border-primary/40 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                    >
                      Buy
                      <ExternalLink className="h-3 w-3" aria-hidden />
                    </a>
                  </td>
                </tr>
              )
            })}
          </tbody>
        </table>
      </div>
    </div>
  )
}
