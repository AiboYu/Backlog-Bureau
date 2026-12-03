import { render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { DealsRadarPage } from './DealsRadarPage'

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <MemoryRouter>
        <DealsRadarPage />
      </MemoryRouter>
    </QueryClientProvider>,
  )
}

const storesPayload = [
  { storeID: '1', storeName: 'Steam', isActive: 1, images: { banner: '', logo: '', icon: '' } },
]

const dealsPayload = [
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
    dealRating: '10.0',
    thumb: 'https://example.com/c.jpg',
  },
  {
    internalName: 'DEEPCUTGAME',
    title: 'Deep Cut Game',
    dealID: 'd2',
    storeID: '1',
    gameID: '999999',
    salePrice: '2.99',
    normalPrice: '29.99',
    isOnSale: '1',
    savings: '90.000000',
    dealRating: '8.0',
    thumb: 'https://example.com/d.jpg',
  },
]

function stubApi() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('/stores')) return jsonResponse(storesPayload)
      if (url.includes('/deals')) return jsonResponse(dealsPayload)
      return jsonResponse([])
    }),
  )
}

afterEach(() => {
  vi.unstubAllGlobals()
})

describe('DealsRadarPage', () => {
  it('renders live deals with storefront names and prices', async () => {
    stubApi()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /cyberpunk 2077/i })).toBeInTheDocument(),
    )
    expect(screen.getByRole('heading', { name: /deep cut game/i })).toBeInTheDocument()
    expect(screen.getAllByText('$17.99').length).toBeGreaterThan(0)
    expect(screen.getByText('70%')).toBeInTheDocument()
    expect(screen.getAllByText('Steam').length).toBeGreaterThan(0)
    // Each deal links to its game dossier and a purchase deep-link.
    expect(screen.getByRole('link', { name: /cyberpunk 2077/i })).toHaveAttribute(
      'href',
      '/game/202350',
    )
  })

  it('flags the deepest cuts with a "Deep cut" stamp', async () => {
    stubApi()
    renderPage()

    await waitFor(() =>
      expect(screen.getByRole('heading', { name: /deep cut game/i })).toBeInTheDocument(),
    )
    expect(screen.getByText('Deep cut')).toBeInTheDocument()
    expect(screen.getAllByText('90%').length).toBeGreaterThan(0)
  })

  it('shows an empty state when no deals match', async () => {
    vi.stubGlobal(
      'fetch',
      vi.fn(async (input: RequestInfo | URL) => {
        const url = String(input)
        if (url.includes('/stores')) return jsonResponse(storesPayload)
        return jsonResponse([])
      }),
    )
    renderPage()

    await waitFor(() =>
      expect(screen.getByText(/no deals on the radar/i)).toBeInTheDocument(),
    )
  })
})
