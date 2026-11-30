import { lazy } from 'react'
import { Navigate, Route, Routes } from 'react-router'
import { AppShell } from '@/components/layout/AppShell'
import { PlaceholderPage } from '@/components/layout/PlaceholderPage'
import { HomePage } from '@/features/home/pages/HomePage'

// Route-level code splitting: the dossier pulls in Recharts, so keep it out of
// the initial bundle.
const DiscoverPage = lazy(() =>
  import('@/features/discover/pages/DiscoverPage').then((m) => ({ default: m.DiscoverPage })),
)
const GameDossierPage = lazy(() =>
  import('@/features/game/pages/GameDossierPage').then((m) => ({ default: m.GameDossierPage })),
)

export function AppRouter() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route index element={<HomePage />} />
        <Route path="discover" element={<DiscoverPage />} />
        <Route path="game/:id" element={<GameDossierPage />} />
        <Route
          path="deals"
          element={
            <PlaceholderPage
              eyebrow="Live Surveillance"
              title="Deals Radar"
              description="Track active discounts across every storefront."
              code="RADAR"
            />
          }
        />
        <Route
          path="watchlist"
          element={
            <PlaceholderPage
              eyebrow="Ongoing Surveillance"
              title="Surveillance List"
              description="Your tracked cases and price targets."
              code="WATCH"
            />
          }
        />
        <Route
          path="budget"
          element={
            <PlaceholderPage
              eyebrow="Field Operations"
              title="Field Budget"
              description="Plan purchases within a budget."
              code="BUDGET"
            />
          }
        />
        <Route
          path="faceoff"
          element={
            <PlaceholderPage
              eyebrow="Comparative Analysis"
              title="Game Face-Off"
              description="Pit two cases against each other."
              code="VS"
            />
          }
        />
        <Route
          path="intel"
          element={
            <PlaceholderPage
              eyebrow="Analysis"
              title="Intelligence Report"
              description="Aggregate findings from your investigations."
              code="INTEL"
            />
          }
        />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Route>
    </Routes>
  )
}
