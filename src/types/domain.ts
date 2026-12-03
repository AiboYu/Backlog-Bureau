/** Status vocabulary used by the bureau stamp badges. */
export type StampStatus = 'verified' | 'on-sale' | 'surveillance' | 'cleared' | 'flag'

/** A minimal "case file" summary used to render a dossier card. */
export interface Dossier {
  /** Stable identifier used to build the case-file number (e.g. "1091500"). */
  id: string
  title: string
  synopsis: string
  /** Optional evidence-photo URL. When absent, a styled placeholder is shown. */
  thumb?: string
  price: number
  savingsPercent: number
  rating: number
  status: StampStatus
}

/** A game under surveillance in the watchlist (localStorage-persisted). */
export interface WatchlistItem {
  /** CheapShark game id — the case-file number source. */
  gameID: string
  title: string
  /** Optional evidence thumbnail captured when the item was filed. */
  thumb?: string
  /** Unix timestamp (ms) when the case was filed. */
  addedAt: number
  /** Optional "drop to this price" target; hit when current price ≤ target. */
  targetPrice?: number
}

/** Field Budget preferences (localStorage-persisted). */
export interface BudgetState {
  /** Spending ceiling in USD; `0` means "not set". */
  budget: number
  /** Watchlist game ids selected for purchase. */
  selectedGameIds: string[]
}
