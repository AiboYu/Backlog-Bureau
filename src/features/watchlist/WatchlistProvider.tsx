import { useCallback, useMemo, type ReactNode } from 'react'
import { usePersistentState } from '@/hooks/usePersistentState'
import type { WatchlistItem } from '@/types/domain'
import { WatchlistContext } from './context'

const STORAGE_KEY = 'backlog-bureau:watchlist'

/**
 * Shared, localStorage-backed watchlist store.
 *
 * A single provider at the app root keeps the dossier page's "surveillance"
 * control and the watchlist page in sync across route changes — something
 * `usePersistentState` alone cannot do (each instance would hold its own state).
 */
export function WatchlistProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = usePersistentState<WatchlistItem[]>(STORAGE_KEY, [])

  const add = useCallback(
    (item: WatchlistItem) => {
      setItems((prev) => (prev.some((i) => i.gameID === item.gameID) ? prev : [...prev, item]))
    },
    [setItems],
  )

  const remove = useCallback(
    (gameId: string) => {
      setItems((prev) => prev.filter((i) => i.gameID !== gameId))
    },
    [setItems],
  )

  const setTargetPrice = useCallback(
    (gameId: string, targetPrice: number | undefined) => {
      setItems((prev) =>
        prev.map((i) => (i.gameID === gameId ? { ...i, targetPrice } : i)),
      )
    },
    [setItems],
  )

  const has = useCallback((gameId: string) => items.some((i) => i.gameID === gameId), [items])

  const value = useMemo(
    () => ({ items, add, remove, setTargetPrice, has }),
    [items, add, remove, setTargetPrice, has],
  )

  return <WatchlistContext.Provider value={value}>{children}</WatchlistContext.Provider>
}
