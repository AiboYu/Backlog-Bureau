import { createContext, useContext } from 'react'
import type { WatchlistItem } from '@/types/domain'

export interface WatchlistContextValue {
  items: WatchlistItem[]
  /** Add a game to surveillance (no-op if already filed). */
  add: (item: WatchlistItem) => void
  /** Remove a game from surveillance. */
  remove: (gameId: string) => void
  /** Set (or clear) the target price for a surveilled game. */
  setTargetPrice: (gameId: string, targetPrice: number | undefined) => void
  /** Whether a game is currently under surveillance. */
  has: (gameId: string) => boolean
}

export const WatchlistContext = createContext<WatchlistContextValue | null>(null)

export function useWatchlist(): WatchlistContextValue {
  const ctx = useContext(WatchlistContext)
  if (!ctx) throw new Error('useWatchlist must be used within a WatchlistProvider')
  return ctx
}
