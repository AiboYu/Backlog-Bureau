import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router'
import { describe, expect, it } from 'vitest'
import { GameCard } from './GameCard'

function renderCard(props: Parameters<typeof GameCard>[0]) {
  return render(
    <MemoryRouter>
      <GameCard {...props} />
    </MemoryRouter>,
  )
}

describe('GameCard', () => {
  it('renders case number, title, price, savings, and critic score', () => {
    renderCard({
      gameID: '273928',
      title: 'Suicide Squad: Kill the Justice League',
      thumb: 'https://example.com/t.jpg',
      price: 3.5,
      savingsPercent: 95,
      metacriticScore: 63,
      isOnSale: true,
    })

    expect(screen.getByText(/CASE-0273928/i)).toBeInTheDocument()
    expect(
      screen.getByRole('heading', { name: /suicide squad: kill the justice league/i }),
    ).toBeInTheDocument()
    expect(screen.getByText('$3.50')).toBeInTheDocument()
    expect(screen.getByText('95%')).toBeInTheDocument()
    expect(screen.getByText('63')).toBeInTheDocument()
    expect(screen.getByText('On Sale')).toBeInTheDocument()
  })

  it('links to the correct dossier route', () => {
    renderCard({ gameID: '273928', title: 'Game', price: 3.5 })
    expect(screen.getByRole('link')).toHaveAttribute('href', '/game/273928')
  })

  it('gracefully renders missing savings and rating', () => {
    renderCard({ gameID: '1', title: 'Unknown Data Game', price: 9.99 })
    expect(screen.getByText('—')).toBeInTheDocument()
    expect(screen.getByText('N/A')).toBeInTheDocument()
    expect(screen.getByText('Verified')).toBeInTheDocument()
  })
})
