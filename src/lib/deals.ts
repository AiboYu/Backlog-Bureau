import type { Deal } from '@/types/cheapshark'

/**
 * Collapse a per-store deal feed into one entry per game, keeping the single
 * cheapest current deal (ties broken toward the higher discount).
 *
 * CheapShark's `GET /deals` returns one row per storefront, so the same game
 * can appear many times. Discovery surfaces games, not raw deals, so we dedupe.
 */
export function dedupeDealsByGame(deals: Deal[]): Deal[] {
  const byGame = new Map<string, Deal>()
  for (const deal of deals) {
    const existing = byGame.get(deal.gameID)
    if (!existing) {
      byGame.set(deal.gameID, deal)
      continue
    }
    const cheaper = deal.salePrice < existing.salePrice
    const samePriceBetterSavings =
      deal.salePrice === existing.salePrice && deal.savingsPercent > existing.savingsPercent
    if (cheaper || samePriceBetterSavings) {
      byGame.set(deal.gameID, deal)
    }
  }
  return [...byGame.values()]
}

/** Return the lowest-priced deal in a list, or `undefined` for an empty list. */
export function bestDeal(deals: Deal[]): Deal | undefined {
  return deals.reduce<Deal | undefined>((best, deal) => {
    if (!best || deal.salePrice < best.salePrice) return deal
    return best
  }, undefined)
}
