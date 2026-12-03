import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { QueryClientProvider } from '@tanstack/react-query'
import { MemoryRouter } from 'react-router'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { createQueryClient, jsonResponse } from '@/test/utils'
import { WatchlistProvider } from '@/features/watchlist/WatchlistProvider'
import type { WatchlistItem } from '@/types/domain'
import { BudgetPage } from './BudgetPage'

const STORAGE_KEY = 'backlog-bureau:watchlist'
const BUDGET_KEY = 'backlog-bureau:budget'

const items: WatchlistItem[] = [
  { gameID: '111', title: 'Game One', addedAt: 1 },
  { gameID: '222', title: 'Game Two', addedAt: 2 },
]

function renderPage() {
  return render(
    <QueryClientProvider client={createQueryClient()}>
      <WatchlistProvider>
        <MemoryRouter>
          <BudgetPage />
        </MemoryRouter>
      </WatchlistProvider>
    </QueryClientProvider>,
  )
}

function stubGameDetails() {
  vi.stubGlobal(
    'fetch',
    vi.fn(async (input: RequestInfo | URL) => {
      const url = String(input)
      if (url.includes('id=111')) {
        return jsonResponse({
          info: { title: 'Game One' },
          cheapestPriceEver: { price: '8' },
          deals: [{ storeID: '1', dealID: 'a', price: '10', retailPrice: '20', savings: '50' }],
        })
      }
      if (url.includes('id=222')) {
        return jsonResponse({
          info: { title: 'Game Two' },
          cheapestPriceEver: { price: '18' },
          deals: [{ storeID: '1', dealID: 'b', price: '20', retailPrice: '30', savings: '33' }],
        })
      }
      return jsonResponse([])
    }),
  )
}

beforeEach(() => {
  window.localStorage.clear()
})

describe('BudgetPage', () => {
  it('shows an empty state when the watchlist is empty', () => {
    renderPage()
    expect(screen.getByText(/nothing to budget yet/i)).toBeInTheDocument()
  })

  it('computes totals and flags an over-budget plan', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    stubGameDetails()
    renderPage()

    // Wait for live prices to resolve (Game One current $10.00; Game Two
    // retail $30.00 is unique while nothing is selected).
    await screen.findByText('$10.00')
    await screen.findByText('$30.00')

    // Set the spending ceiling to $25.
    const budgetInput = screen.getByLabelText(/spending ceiling/i)
    fireEvent.change(budgetInput, { target: { value: '25' } })

    // Add both games to the purchase plan.
    fireEvent.click(screen.getByRole('checkbox', { name: /add game one to purchase plan/i }))
    fireEvent.click(screen.getByRole('checkbox', { name: /add game two to purchase plan/i }))

    // $10 + $20 = $30, which exceeds the $25 ceiling by $5. The total appears in
    // the summary (and may also match a retail price), so assert at least one.
    await waitFor(() => expect(screen.getAllByText('$30.00').length).toBeGreaterThan(0))
    expect(screen.getByText(/exceeds the ceiling/i)).toBeInTheDocument()
    expect(screen.getAllByText(/over budget/i).length).toBeGreaterThan(0)
  })

  it('persists the budget and selection to localStorage', async () => {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
    stubGameDetails()
    renderPage()

    await screen.findByText('$10.00')

    fireEvent.change(screen.getByLabelText(/spending ceiling/i), { target: { value: '40' } })
    fireEvent.click(screen.getByRole('checkbox', { name: /add game one to purchase plan/i }))

    await waitFor(() => {
      const stored = JSON.parse(window.localStorage.getItem(BUDGET_KEY) ?? '{}')
      expect(stored.budget).toBe(40)
      expect(stored.selectedGameIds).toContain('111')
    })
  })
})
