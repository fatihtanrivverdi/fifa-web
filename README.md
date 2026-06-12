# ⚽ World Cup AI Predictor

A web app that shows World Cup fixtures, team squads and player details, and
generates **AI-driven match predictions** with win/draw/loss probabilities,
expected goals, a most-likely scoreline, and a plain-language explanation.

Built with **Next.js (App Router) + TypeScript**.

## Features

- **Fixtures view** — live, upcoming and finished matches with venue and kickoff.
- **Match breakdown** — win/draw/loss probabilities, expected goals, likely
  scoreline, head-to-head comparison and players to watch.
- **Team pages** — full squad list, ratings (attack/defense), recent form and
  the team's fixtures.
- **Player pages** — stats (apps, goals, assists, rating) and a scouting note.

## How the prediction works

The predictor is a transparent **Poisson statistical model** (`lib/predict.ts`),
not a black box:

1. Each team's attack/defense rating is adjusted for recent form and a small
   home-side edge to produce an **expected goals** value.
2. The Poisson distribution turns those into the probability of every scoreline
   (0–6 goals per side).
3. Summing the grid gives win/draw/loss probabilities and the most likely score.
4. A short rationale is generated from the ratings, form and top scorer.

## Data sources

The app reads all data through one async seam — `lib/source.ts` — so pages
never care where the data comes from. Two providers implement the same
`DataProvider` contract (`lib/providers/provider.ts`):

- **Mock** (`lib/providers/mockProvider.ts`) — the bundled sample dataset in
  `lib/data.ts`. Used by default.
- **API-Football** (`lib/providers/apiFootball.ts`) — live fixtures, standings,
  teams and player stats from [api-football.com](https://www.api-football.com/).

Switch sources with environment variables (see `.env.example`):

```bash
DATA_SOURCE=api
FOOTBALL_API_KEY=your_key_here
```

Behaviour:

- Live API responses are fetched **server-side** and cached with Next.js ISR
  (`revalidate`), which also keeps you under the rate limit.
- The API key is server-only and never shipped to the browser.
- If the live source is enabled but a request fails, the app **falls back to
  mock data** so it never renders blank.
- API-Football has no abstract attack/defense ratings, so those are derived
  from each team's scoring/conceding rate in the standings to feed the model.

> Local testing of the live API requires network egress to
> `v3.football.api-sports.io`. On Vercel, outbound is open and it just works.

## Getting started

```bash
npm install
npm run dev      # http://localhost:3000
```

Other scripts:

```bash
npm run build    # production build
npm run start    # serve the production build
npm run lint     # lint
```

## Project structure

```
app/                 Next.js App Router pages
  page.tsx           Fixtures + teams home
  match/[id]/        Match breakdown + prediction
  team/[id]/         Team squad & fixtures
  player/[id]/       Player profile
components/           Reusable UI (MatchCard, ProbBar, FormRow)
lib/
  types.ts           Domain types
  config.ts          Env-driven configuration
  source.ts          Async data seam (provider selection + fallback)
  data.ts            Mock dataset + accessors
  predict.ts         Poisson prediction model
  stats.ts           Standings, leaderboards & title odds
  providers/
    provider.ts      DataProvider interface
    mockProvider.ts  Mock-data provider
    apiFootball.ts   Live API-Football provider
    flags.ts         Country → flag emoji mapping
```

> Predictions are for entertainment and demonstration only — not betting advice.
