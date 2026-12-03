import { site } from '@/config/site'
import {
  normalizeDeal,
  normalizeGameDetail,
  normalizeSearchResult,
  normalizeStore,
} from '@/lib/normalize'
import type {
  CheapSharkDeal,
  CheapSharkGameDetail,
  CheapSharkSearchResult,
  CheapSharkStore,
  Deal,
  GameDetail,
  GameSearchResult,
  Store,
} from '@/types/cheapshark'
import { request } from './client'

/** Sort options accepted by `GET /deals` (`sortBy`). */
export type DealSort =
  | 'Deal Rating'
  | 'Title'
  | 'Savings'
  | 'Price'
  | 'Metacritic'
  | 'Reviews'
  | 'Recent'

/**
 * Sort fields whose natural (default) CheapShark order is already descending.
 *
 * CheapShark's `desc` flag is not a uniform "descending = 1". It reverses each
 * field's *natural* order: for `Price`/`Title` that natural order is ascending,
 * so `desc=1` yields a true descending result; for the fields below the natural
 * order is descending, so `desc=1` yields an *ascending* result. Verified live:
 * `sortBy=Savings&desc=1` returns ~1% savings first while `desc=0` returns 100%.
 *
 * `Release Date` is deliberately absent: CheapShark ignores the `desc` flag for
 * that field (both directions return identical rows), so it cannot be sorted
 * both ways reliably.
 */
const DESC_BY_DEFAULT: ReadonlySet<DealSort> = new Set([
  'Savings',
  'Metacritic',
  'Deal Rating',
  'Reviews',
  'Recent',
])

/**
 * Translate a caller's "descending?" intent into CheapShark's `desc` flag.
 *
 * `descending = true` always means "highest / most recent first" to callers.
 * Most fields honor `desc` at face value; the natural-descending fields above
 * are inverted so that intent is preserved.
 */
export function sortDescFlag(sortBy: DealSort, descending: boolean): 0 | 1 {
  const flag = descending ? 1 : 0
  return (DESC_BY_DEFAULT.has(sortBy) ? flag ^ 1 : flag) as 0 | 1
}

/** Filters accepted by `GET /deals`. */
export interface DealParams {
  storeID?: string
  upperPrice?: number
  lowerPrice?: number
  pageNumber?: number
  pageSize?: number
  onSale?: boolean
  metacritic?: number
  sortBy?: DealSort
  desc?: boolean
  title?: string
}

/** Search the catalog by title (`GET /games?title=&limit=`). */
export async function searchGames(title: string, limit = 20): Promise<GameSearchResult[]> {
  const raw = await request<CheapSharkSearchResult[]>('/games', {
    params: { title, limit },
  })
  return raw.map(normalizeSearchResult)
}

/** Fetch a single game dossier (`GET /games?id=`). */
export async function getGame(gameId: string): Promise<GameDetail> {
  const raw = await request<CheapSharkGameDetail>('/games', { params: { id: gameId } })
  return normalizeGameDetail(raw)
}

/** Fetch live deals (`GET /deals`). */
export async function getDeals(params: DealParams = {}): Promise<Deal[]> {
  const query: Record<string, string | number | undefined> = {
    storeID: params.storeID,
    upperPrice: params.upperPrice,
    lowerPrice: params.lowerPrice,
    pageNumber: params.pageNumber,
    pageSize: params.pageSize,
    metacritic: params.metacritic,
    title: params.title,
    sortBy: params.sortBy,
  }
  if (params.onSale !== undefined) query.onSale = params.onSale ? 1 : 0
  if (params.desc !== undefined) {
    query.desc = params.sortBy !== undefined ? sortDescFlag(params.sortBy, params.desc) : params.desc ? 1 : 0
  }

  const raw = await request<CheapSharkDeal[]>('/deals', { params: query })
  return raw.map(normalizeDeal)
}

/** Fetch all storefronts (`GET /stores`). */
export async function getStores(): Promise<Store[]> {
  const raw = await request<CheapSharkStore[]>('/stores')
  return raw.map(normalizeStore)
}

/**
 * Build a purchase redirect URL from a deal id.
 *
 * CheapShark returns the `dealID` already URL-encoded; the redirect endpoint
 * expects it passed through as-is (decoding first would corrupt base64 `+`/`/`
 * characters in the query string).
 */
export function buildDealRedirectUrl(dealId: string): string {
  return `${site.storeAssetBaseUrl.replace(/\/$/, '')}/redirect?dealID=${dealId}`
}
