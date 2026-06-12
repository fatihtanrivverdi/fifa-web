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

## Data

All teams, players and fixtures live in `lib/data.ts` as **illustrative sample
data** — there is no live feed. The accessor functions (`getTeam`, `getMatch`,
…) form a clean seam, so this module can be swapped for a real football API
later without changing the UI.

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
  data.ts            Mock dataset + accessors
  predict.ts         Poisson prediction model
```

> Predictions are for entertainment and demonstration only — not betting advice.
