import type { Team, Player, Result } from "./types";

/**
 * A transparent statistical prediction model.
 *
 * It converts each team's attack/defense ratings (adjusted for recent form and
 * a small host-nation style edge for the home side) into an expected number of
 * goals, then uses the Poisson distribution to derive the probability of every
 * scoreline. From that grid we read off win/draw/loss probabilities, the most
 * likely scoreline, and a human-readable rationale.
 *
 * The maths is deliberately simple and explainable rather than a black box.
 */

const LEAGUE_AVG_GOALS = 1.35; // baseline goals per team for an average match
const AVG_ATTACK = 87; // dataset-wide reference attack rating
const AVG_DEFENSE = 84; // dataset-wide reference defense rating
const HOME_EDGE = 1.08; // mild advantage for the nominal home side
const MAX_GOALS = 6; // scoreline grid is 0..MAX_GOALS for each team

export interface Prediction {
  homeWin: number; // probability 0-1
  draw: number;
  awayWin: number;
  expectedGoals: { home: number; away: number };
  likelyScore: { home: number; away: number };
  /** Confidence in the single most likely outcome, 0-1. */
  confidence: number;
  explanation: string;
}

function factorial(n: number): number {
  let result = 1;
  for (let i = 2; i <= n; i++) result *= i;
  return result;
}

/** Poisson probability mass for exactly k events given mean lambda. */
function poisson(k: number, lambda: number): number {
  return (Math.exp(-lambda) * Math.pow(lambda, k)) / factorial(k);
}

/** Convert recent form into a small multiplier around 1.0 (≈0.92–1.08). */
function formFactor(form: Result[]): number {
  if (form.length === 0) return 1;
  const points = form.reduce((sum, r) => sum + (r === "W" ? 3 : r === "D" ? 1 : 0), 0);
  const maxPoints = form.length * 3;
  // Map [0, maxPoints] -> [-1, 1], then scale to ±8%.
  const normalized = (points / maxPoints) * 2 - 1;
  return 1 + normalized * 0.08;
}

function expectedGoals(attacker: Team, defender: Team, isHome: boolean): number {
  const attackStrength = (attacker.attack / AVG_ATTACK) * formFactor(attacker.form);
  const defenseWeakness = AVG_DEFENSE / defender.defense;
  const homeMultiplier = isHome ? HOME_EDGE : 1 / HOME_EDGE;
  const xg = LEAGUE_AVG_GOALS * attackStrength * defenseWeakness * homeMultiplier;
  // Keep within a sane range for the Poisson grid.
  return Math.max(0.2, Math.min(xg, 4));
}

function topScorer(squad: Player[]): Player | undefined {
  if (squad.length === 0) return undefined;
  return squad.reduce((best, p) => (p.stats.goals > best.stats.goals ? p : best));
}

/**
 * Predict a match outcome.
 *
 * Squads are optional: when provided, the explanation names each side's leading
 * scorer. The probability maths depends only on team ratings, so the prediction
 * works even when squad data isn't loaded (e.g. on list views).
 */
export function predictMatch(
  home: Team,
  away: Team,
  homeSquad: Player[] = [],
  awaySquad: Player[] = [],
): Prediction {
  const homeXG = expectedGoals(home, away, true);
  const awayXG = expectedGoals(away, home, false);

  let homeWin = 0;
  let draw = 0;
  let awayWin = 0;
  let bestProb = 0;
  let likely = { home: 0, away: 0 };

  for (let h = 0; h <= MAX_GOALS; h++) {
    for (let a = 0; a <= MAX_GOALS; a++) {
      const p = poisson(h, homeXG) * poisson(a, awayXG);
      if (h > a) homeWin += p;
      else if (h === a) draw += p;
      else awayWin += p;
      if (p > bestProb) {
        bestProb = p;
        likely = { home: h, away: a };
      }
    }
  }

  // Normalise (the grid truncates a tiny tail beyond MAX_GOALS).
  const total = homeWin + draw + awayWin;
  homeWin /= total;
  draw /= total;
  awayWin /= total;

  const confidence = Math.max(homeWin, draw, awayWin);

  return {
    homeWin,
    draw,
    awayWin,
    expectedGoals: {
      home: Math.round(homeXG * 100) / 100,
      away: Math.round(awayXG * 100) / 100,
    },
    likelyScore: likely,
    confidence,
    explanation: buildExplanation(home, away, {
      homeWin,
      draw,
      awayWin,
      homeXG,
      awayXG,
      likely,
      homeSquad,
      awaySquad,
    }),
  };
}

function pct(n: number): string {
  return `${Math.round(n * 100)}%`;
}

function buildExplanation(
  home: Team,
  away: Team,
  ctx: {
    homeWin: number;
    draw: number;
    awayWin: number;
    homeXG: number;
    awayXG: number;
    likely: { home: number; away: number };
    homeSquad: Player[];
    awaySquad: Player[];
  },
): string {
  const favourite = ctx.homeWin >= ctx.awayWin ? home : away;
  const underdog = favourite.id === home.id ? away : home;
  const favProb = favourite.id === home.id ? ctx.homeWin : ctx.awayWin;
  const favSquad = favourite.id === home.id ? ctx.homeSquad : ctx.awaySquad;

  const ratingGap = favourite.rating - underdog.rating;
  const star = topScorer(favSquad);

  const parts: string[] = [];

  if (Math.abs(ctx.homeWin - ctx.awayWin) < 0.08) {
    parts.push(
      `This projects as a tight contest — ${home.name} and ${away.name} are closely matched, so a draw (${pct(ctx.draw)}) is firmly in play.`,
    );
  } else {
    parts.push(
      `The model makes ${favourite.name} favourites with a ${pct(favProb)} chance of winning${
        ratingGap > 0 ? `, edging ${underdog.name} on overall rating (${favourite.rating} vs ${underdog.rating})` : ""
      }.`,
    );
  }

  parts.push(
    `Expected goals: ${home.name} ${ctx.homeXG.toFixed(2)} – ${ctx.awayXG.toFixed(2)} ${away.name}, pointing to a likely ${ctx.likely.home}–${ctx.likely.away} scoreline.`,
  );

  const favForm = favourite.form.slice(0, 3).join("-");
  parts.push(`${favourite.name} come in on recent form of ${favForm}.`);

  if (star) {
    parts.push(`Watch ${star.name}, who has ${star.stats.goals} goals so far and is ${favourite.name}'s main threat.`);
  }

  return parts.join(" ");
}
