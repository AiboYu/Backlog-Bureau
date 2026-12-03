# Backlog Bureau

**A digital game investigation bureau.** Discover games, compare prices, analyze
discounts, manage a watchlist, and plan purchases within a budget — all wrapped in a
"Classified Case Files" noir aesthetic.

Built for the **CSE 2004 Web Development** final project.

🔗 **Live demo:** <https://aiboyu.github.io/Backlog-Bureau/>

---

## The concept

Every game is an _open case_. The Backlog Bureau treats price-hunting as detective work:
each feature borrows the vocabulary of an investigative agency.

| App concept      | Bureau vocabulary       |
| ---------------- | ----------------------- |
| Home / landing   | **Headquarters**        |
| Search / browse  | **Open a Case**         |
| Game detail page | **Game Dossier**        |
| Live deals       | **Deals Radar**         |
| Watchlist        | **Surveillance List**   |
| Budget planner   | **Field Budget**        |
| Game comparison  | **Game Face-Off**       |
| Analytics        | **Intelligence Report** |

---

## Features

- **Open a Case** — search the CheapShark catalog by title, or browse live deals and
  filter by price, storefront, Metacritic score, and on-sale status.
- **Game Dossier** — per-game case file with a store price-comparison chart, current vs.
  cheapest-ever price, ratings, and a deep-link to purchase.
- **Deals Radar** — a sortable, filterable feed of live discounts with a savings
  histogram and top-deal statistics.
- **Surveillance List** — a `localStorage`-persisted watchlist with per-game price targets
  and "target met / pending" detection.
- **Field Budget** — set a spending ceiling, select games, and see allocation, remaining
  budget, and over-budget warnings.
- **Game Face-Off** — head-to-head comparison of two games across price, discount, critic
  score, and distance-to-low, with a weighted verdict.
- **Intelligence Report** — an analytics dashboard aggregating your actual watchlist,
  budget, and live price data into KPIs, Recharts visualizations, and written insights.
- **Personal price history** — each visit snapshots the cheapest price locally, building a
  per-game time series (CheapShark has no historical endpoint).

All data comes from the live [CheapShark](https://www.cheapshark.com/) API — no mock data,
no backend, no auth.

---

## Tech stack

| Concern       | Choice                                     |
| ------------- | ------------------------------------------ |
| Framework     | React 19 (Vite)                            |
| Language      | TypeScript (strict)                        |
| Styling       | Tailwind CSS v4 + shadcn/ui                |
| Animation     | Motion (Framer Motion)                     |
| Charts        | Recharts                                   |
| Icons         | Lucide React                               |
| Routing       | React Router (HashRouter for GitHub Pages) |
| Server state  | TanStack Query                             |
| Persistence   | `localStorage`                             |
| Testing       | Vitest + React Testing Library             |
| Lint / format | ESLint + Prettier                          |

---

## Getting started

```bash
# Install dependencies
npm install

# Start the dev server
npm run dev

# Run the production build (typecheck + bundle)
npm run build

# Preview the production build locally
npm run preview
```

### Checks

```bash
npm run typecheck    # tsc -b
npm run lint         # ESLint
npm run test:run     # Vitest (single run)
npm run format:check # Prettier
```

---

## Deployment

The site is deployed to GitHub Pages at
<https://aiboyu.github.io/Backlog-Bureau/> via a GitHub Actions workflow
(`.github/workflows/deploy.yml`) that runs typecheck, lint, tests, and the production
build on every push to `main`, then publishes the `dist/` artifact.

- Vite `base: './'` (relative) + **HashRouter** means no server-side 404 handling is
  needed on GitHub Pages.
- CheapShark is called directly from the browser (CORS `*`, no API key), so the deployed
  site works identically to local development.

---

## Project structure

```
src/
  app/                  # app shell: router, providers
  components/
    ui/                 # shadcn primitives
    layout/             # sidebar, mobile nav
    bureau/             # domain components (StampBadge, FileNumber, EvidenceImage, …)
  features/
    home/               # Headquarters
    discover/           # Open a Case
    game/               # Game Dossier
    deals/              # Deals Radar
    watchlist/          # Surveillance List
    budget/             # Field Budget
    faceoff/            # Game Face-Off
    intel/              # Intelligence Report
  services/api/         # CheapShark client, query keys, typed endpoints
  hooks/                # shared hooks (TanStack Query + persistence)
  lib/                  # pure utilities (formatting, budget math, dedupe)
  types/                # CheapShark + app-domain types
  config/               # site constants, navigation
  test/                 # Vitest setup + helpers
  styles/globals.css    # design tokens + Tailwind
```

---

## Design system

The "Classified Case Files" identity is driven by strict tokens in
`src/styles/globals.css`:

- **Palette** — deep ink base `#0E0F13`, warm paper `#F4EFE6`, phosphor signal teal
  `#2DD4BF`, caution amber `#F5A524`, stamp red `#E5484D`.
- **Typography** — IBM Plex Mono for data, IBM Plex Sans for UI, Space Grotesk for
  display headings.
- **Signature motifs** — generated `FILE No.` per game (`CASE-1091500`), rubber-stamp
  status badges, redacted-bar skeletons, ledger/grid lines, and a faint `CLASSIFIED`
  watermark.
