import { useQueries } from '@tanstack/react-query'
import { getGame } from '@/services/api/cheapshark'
import { queryKeys } from '@/services/api/queryKeys'

/**
 * Fetch full dossiers for a list of game ids in parallel.
 *
 * CheapShark has no bulk endpoint, so each id becomes its own `GET /games?id=`
 * request. Results are returned in the same order as `ids`, sharing the
 * per-game cache with `useGame`.
 */
export function useGames(ids: string[]) {
  return useQueries({
    queries: ids.map((id) => ({
      queryKey: queryKeys.game(id),
      queryFn: () => getGame(id),
      staleTime: 1000 * 60 * 5,
    })),
  })
}
