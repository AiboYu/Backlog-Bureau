/**
 * Pure head-to-head comparison logic for Game Face-Off.
 *
 * A game "wins" a dimension only when both sides have real data and one is
 * strictly better. Missing data (`undefined`) never fabricates an advantage —
 * it resolves to a tie so the verdict stays grounded in recorded figures.
 */

export type Side = 'a' | 'b'
export type AdvantageWinner = Side | 'tie'

export interface GameStats {
  gameID: string
  title: string
  /** Current cheapest price across storefronts. */
  currentPrice?: number
  /** Historical lowest recorded price. */
  historicalLow?: number
  /** Best current discount as a whole percentage. */
  savingsPercent?: number
  /** Metacritic critic score. */
  metacriticScore?: number
  /** Number of storefronts currently tracked. */
  storeCount: number
}

export interface FaceOffAdvantage {
  key: 'price' | 'savings' | 'critic' | 'history'
  winner: AdvantageWinner
}

export type FaceOffVerdict = Side | 'draw'

export interface FaceOffResult {
  advantages: FaceOffAdvantage[]
  verdict: FaceOffVerdict
}

function compareNumeric(
  a: number | undefined,
  b: number | undefined,
  lowerBetter: boolean,
): AdvantageWinner {
  if (a === undefined || b === undefined || a === b) return 'tie'
  return lowerBetter ? (a < b ? 'a' : 'b') : a > b ? 'a' : 'b'
}

/** Distance to historical low (how much a game is above its floor). */
function historyDistance(game: GameStats): number | undefined {
  const low =
    game.historicalLow !== undefined && game.historicalLow > 0 ? game.historicalLow : undefined
  if (game.currentPrice === undefined || low === undefined) return undefined
  return game.currentPrice - low
}

/** Compare two games across the four recorded dimensions. */
export function computeFaceOff(a: GameStats, b: GameStats): FaceOffResult {
  const advantages: FaceOffAdvantage[] = [
    { key: 'price', winner: compareNumeric(a.currentPrice, b.currentPrice, true) },
    { key: 'savings', winner: compareNumeric(a.savingsPercent, b.savingsPercent, false) },
    { key: 'critic', winner: compareNumeric(a.metacriticScore, b.metacriticScore, false) },
    { key: 'history', winner: compareNumeric(historyDistance(a), historyDistance(b), true) },
  ]

  const aWins = advantages.filter((adv) => adv.winner === 'a').length
  const bWins = advantages.filter((adv) => adv.winner === 'b').length

  const verdict: FaceOffVerdict = aWins === bWins ? 'draw' : aWins > bWins ? 'a' : 'b'

  return { advantages, verdict }
}
