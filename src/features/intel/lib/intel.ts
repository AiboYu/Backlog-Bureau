import type { GameDetail } from '@/types/cheapshark'
import type { WatchlistItem } from '@/types/domain'
import { formatMoney, formatSavings } from '@/lib/format'

/**
 * Intelligence Report aggregation.
 *
 * Every number below is derived from the user's own surveillance list, its live
 * CheapShark dossiers, and the field budget — never fabricated. Games with an
 * unresolved price are carried as `undefined` so they read as "no data" rather
 * than a fake zero.
 */

export type IntelTargetStatus = 'none' | 'met' | 'pending' | 'unavailable'

export interface IntelGame {
  gameID: string
  title: string
  thumb?: string
  /** Current cheapest price across storefronts, when resolvable. */
  currentPrice?: number
  /** Retail price of the current best deal. */
  retailPrice?: number
  /** Savings percent of the current best deal. */
  savingsPercent?: number
  /** Historical lowest price ever recorded. */
  historicalLow?: number
  targetPrice?: number
  targetStatus: IntelTargetStatus
}

export interface IntelReport {
  games: IntelGame[]
  /** Games with a resolvable current price. */
  priced: IntelGame[]
  totalTracked: number
  /** Sum of current best prices across priced games. */
  currentValue: number
  /** Sum of retail prices across priced games. */
  retailValue: number
  /** retailValue - currentValue (capped at 0). */
  potentialSavings: number
  potentialSavingsPercent: number
  targetsSet: number
  targetsMet: number
  targetsPending: number
  /** Mean discount across discounted games (0 when nothing is discounted). */
  averageSavingsPercent: number
  bestDiscount?: IntelGame
  bestDollarSavings?: IntelGame
  hasPricedData: boolean
}

const round2 = (value: number): number => Math.round(value * 100) / 100

/** Dollar gap between a game's retail and current price (never negative). */
export function dollarSavings(game: IntelGame): number {
  const current = game.currentPrice ?? 0
  const retail = Math.max(game.retailPrice ?? current, current)
  return round2(retail - current)
}

function resolveTargetStatus(
  targetPrice: number | undefined,
  currentPrice: number | undefined,
): IntelTargetStatus {
  if (targetPrice === undefined) return 'none'
  if (currentPrice === undefined) return 'unavailable'
  return currentPrice <= targetPrice ? 'met' : 'pending'
}

/** Aggregate a watchlist and its aligned game dossiers into a report. */
export function computeIntelReport(
  items: WatchlistItem[],
  details: (GameDetail | undefined)[],
): IntelReport {
  const games: IntelGame[] = items.map((item, i) => {
    const detail = details[i]
    const prices = detail?.deals.map((d) => d.price) ?? []
    const currentPrice = prices.length > 0 ? Math.min(...prices) : undefined
    const bestDeal =
      currentPrice !== undefined ? detail?.deals.find((d) => d.price === currentPrice) : undefined

    return {
      gameID: item.gameID,
      title: item.title,
      thumb: item.thumb,
      currentPrice,
      retailPrice: bestDeal?.retailPrice,
      savingsPercent: bestDeal?.savingsPercent,
      historicalLow: detail?.cheapestPriceEver.price,
      targetPrice: item.targetPrice,
      targetStatus: resolveTargetStatus(item.targetPrice, currentPrice),
    }
  })

  const priced = games.filter((g) => g.currentPrice !== undefined)

  const currentValue = round2(priced.reduce((sum, g) => sum + (g.currentPrice ?? 0), 0))
  const retailValue = round2(
    priced.reduce((sum, g) => {
      const current = g.currentPrice ?? 0
      return sum + Math.max(g.retailPrice ?? current, current)
    }, 0),
  )
  const potentialSavings = round2(Math.max(retailValue - currentValue, 0))
  const potentialSavingsPercent = retailValue > 0 ? (potentialSavings / retailValue) * 100 : 0

  const targetsSet = games.filter((g) => g.targetPrice !== undefined).length
  const targetsMet = games.filter((g) => g.targetStatus === 'met').length
  const targetsPending = games.filter((g) => g.targetStatus === 'pending').length

  const discounted = priced.filter((g) => (g.savingsPercent ?? 0) > 0)
  const averageSavingsPercent =
    discounted.length > 0
      ? discounted.reduce((sum, g) => sum + (g.savingsPercent ?? 0), 0) / discounted.length
      : 0

  const bestDiscount = [...priced]
    .filter((g) => (g.savingsPercent ?? 0) > 0)
    .sort((a, b) => (b.savingsPercent ?? 0) - (a.savingsPercent ?? 0))[0]

  const bestDollarSavings = [...priced].sort((a, b) => dollarSavings(b) - dollarSavings(a))[0]

  return {
    games,
    priced,
    totalTracked: items.length,
    currentValue,
    retailValue,
    potentialSavings,
    potentialSavingsPercent,
    targetsSet,
    targetsMet,
    targetsPending,
    averageSavingsPercent,
    bestDiscount,
    bestDollarSavings,
    hasPricedData: priced.length > 0,
  }
}

function plural(count: number, word: string): string {
  return count === 1 ? word : `${word}s`
}

/**
 * Human-readable findings derived from the report and budget. Returns an empty
 * array when there is nothing to say yet (no tracked cases).
 */
export function buildInsights(report: IntelReport, budget: number): string[] {
  const insights: string[] = []
  if (report.totalTracked === 0) return insights

  if (!report.hasPricedData) {
    insights.push(
      'Live prices could not be resolved for your tracked cases — check your connection and retry.',
    )
    return insights
  }

  if (report.potentialSavings > 0) {
    insights.push(
      `Acquiring all ${report.totalTracked} tracked ${plural(report.totalTracked, 'case')} now would cost ${formatMoney(report.currentValue)} — ${formatMoney(report.potentialSavings)} (${Math.round(report.potentialSavingsPercent)}%) below their combined retail value.`,
    )
  } else {
    insights.push('None of your tracked cases are currently discounted below their regular price.')
  }

  if (report.bestDiscount && (report.bestDiscount.savingsPercent ?? 0) > 0) {
    insights.push(
      `${report.bestDiscount.title} carries your deepest discount at ${formatSavings(report.bestDiscount.savingsPercent ?? 0)} off.`,
    )
  }

  if (report.targetsSet > 0) {
    insights.push(
      `${report.targetsMet} of ${report.targetsSet} price ${plural(report.targetsSet, 'target')} met.`,
    )
    if (report.targetsPending > 0) {
      insights.push(
        `${report.targetsPending} ${plural(report.targetsPending, 'target')} still ${report.targetsPending === 1 ? 'waits' : 'wait'} for a deeper cut.`,
      )
    }
  }

  if (budget > 0) {
    const remaining = round2(budget - report.currentValue)
    if (remaining >= 0) {
      insights.push(
        `A ${formatMoney(budget)} field budget leaves ${formatMoney(remaining)} after covering every tracked case.`,
      )
    } else {
      insights.push(
        `Covering every tracked case would exceed your ${formatMoney(budget)} budget by ${formatMoney(-remaining)}.`,
      )
    }
  }

  return insights
}
