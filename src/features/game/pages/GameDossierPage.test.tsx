import { render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter, Route, Routes } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { WatchlistProvider } from '@/features/watchlist/WatchlistProvider'
import { GameDossierPage } from './GameDossierPage'

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <WatchlistProvider>
        <MemoryRouter initialEntries={['/game/202350']}>
          <Routes>
            <Route path="/game/:id" element={<GameDossierPage />} />
          </Routes>
        </MemoryRouter>
      </WatchlistProvider>
    </QueryClientProvider>,
  )
}

const storesPayload = [
  { storeID: '1', storeName: 'Steam', isActive: 1, images: { banner: '', logo: '', icon: '' } },
  {
    storeID: '2',
    storeName: 'GamersGate',
    isActive: 1,
    images: { banner: '', logo: '', icon: '' },
  },
]

const gameDetailPayload = {
  info: { title: 'Cyberpunk 2077', steamAppID: '1091500', thumb: 'https://example.com/t.jpg' },
  cheapestPriceEver: { price: '14.99', date: 1742040000 },
  deals: [
    { storeID: '1', dealID: 'd1%3D', price: '17.99', retailPrice: '59.99', savings: '70.000000' },
    { storeID: '2', dealID: 'd2%3D', price: '19.99', retailPrice: '59.99', savings: '66.666000' },
  ],
}

const ratingsPayload = [
  {
    internalName: 'CYBERPUNK2077',
    title: 'Cyberpunk 2077',
    dealID: 'd1',
    storeID: '1',
    gameID: '202350',
    salePrice: '17.99',
    normalPrice: '59.99',
    isOnSale: '1',
    savings: '70.000000',
    metacriticScore: '86',
    steamRatingText: 'Very Positive',
    steamRatingPercent: '79',
    steamRatingCount: '551234',
    dealRating: '10.0',
    thumb: 'https://example.com/t.jpg',
  },
]

function stubApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/stores')) return jsonResponse(storesPayload)
      if (url.includes('/deals')) return jsonResponse(ratingsPayload)
      if (url.includes('/games')) return jsonResponse(gameDetailPayload)
      return jsonResponse([])
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('GameDossierPage', () => {
  it('renders the case file with prices, stores, and ratings', async () => {
    stubApi()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )

    // Unique identifiers
    expect(screen.getByText(/CASE-0202350/i)).toBeInTheDocument()
    expect(screen.getByText('$14.99')).toBeInTheDocument() // historical low

    // Values that appear in both the summary strip and the detail panels
    expect(screen.getAllByText('$17.99').length).toBeGreaterThan(0) // current best
    expect(screen.getAllByText('70%').length).toBeGreaterThan(0) // best savings

    // Ratings and storefront names resolve asynchronously (separate queries).
    await screen.findAllByText('86') // Metacritic
    await screen.findAllByText('Very Positive') // Steam rating
    await screen.findAllByText('Steam')
    await screen.findAllByText('GamersGate')

    // Purchase deep links
    expect(screen.getAllByRole('link', { name: /buy/i })).toHaveLength(2)
  })

  it('gracefully handles a game with no current deals', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('/stores')) return jsonResponse(storesPayload)
        if (url.includes('/games'))
          return jsonResponse({
            ...gameDetailPayload,
            deals: [],
            cheapestPriceEver: { price: '9.99', date: 1742040000 },
          })
        return jsonResponse([])
      }),
    )
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )
    expect(screen.getByText('$9.99')).toBeInTheDocument()
    expect(screen.getAllByText('N/A').length).toBeGreaterThan(0) // no critic score
    expect(screen.queryByRole('link', { name: /open storefront/i })).not.toBeInTheDocument()
  })
})
