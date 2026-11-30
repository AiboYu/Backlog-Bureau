import { useQuery } from '@tanstack/react-query'
import { getDeals } from '@/services/api/cheapshark'
import { queryKeys } from '@/services/api/queryKeys'

export interface GameRatings {
  metacriticScore?: number
  steamRatingText?: string
  steamRatingPercent?: number
  steamRatingCount?: number
}

const EMPTY: GameRatings = {}

/**
 * Fetch ratings for a specific game.
 *
 * `GET /games?id=` omits ratings, so we pull the game's deals from `GET /deals`
 * (keyed by exact title) and keep the rows matching this `gameID`. Ratings are
 * per-game, so all matching rows share the same Metacritic / Steam values.
 */
export function useGameRatings(gameId: string | undefined, title: string | undefined) {
  return useQuery({
    queryKey: [...queryKeys.deals({ title, pageSize: 60 }), 'ratings', gameId ?? ''],
    queryFn: async (): Promise<GameRatings> => {
      if (!title || !gameId) return EMPTY
      const deals = await getDeals({ title, pageSize: 60 })
      const mine = deals.filter((d) => d.gameID === gameId)
      const withMeta = mine.find((d) => d.metacriticScore !== undefined && d.metacriticScore > 0)
      const withSteam = mine.find((d) => d.steamRatingText != null && d.steamRatingText !== '')
      return {
        metacriticScore: withMeta?.metacriticScore,
        steamRatingText: withSteam?.steamRatingText ?? undefined,
        steamRatingPercent: withSteam?.steamRatingPercent,
        steamRatingCount: withSteam?.steamRatingCount,
      }
    },
    enabled: Boolean(gameId) && Boolean(title),
    staleTime: 1000 * 60 * 5,
  })
}
