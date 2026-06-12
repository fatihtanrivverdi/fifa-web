import type { Team, Player } from "./types";
import { getTeams, getMatches, getPlayersByTeam } from "./source";

/** League / group table row. */
export interface Standing {
  team: Team;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  goalsFor: number;
  goalsAgainst: number;
  goalDifference: number;
  points: number;
}

/**
 * Build group standings from completed matches.
 * Only finished matches count toward the table (live games are provisional).
 */
export async function computeStandings(): Promise<Record<string, Standing[]>> {
  const [teams, matches] = await Promise.all([getTeams(), getMatches()]);
  const rows = new Map<string, Standing>();
  for (const team of teams) {
    rows.set(team.id, {
      team,
      played: 0,
      won: 0,
      drawn: 0,
      lost: 0,
      goalsFor: 0,
      goalsAgainst: 0,
      goalDifference: 0,
      points: 0,
    });
  }

  for (const match of matches) {
    if (match.status !== "finished" || !match.score) continue;
    const home = rows.get(match.homeTeamId);
    const away = rows.get(match.awayTeamId);
    if (!home || !away) continue;

    home.played++;
    away.played++;
    home.goalsFor += match.score.home;
    home.goalsAgainst += match.score.away;
    away.goalsFor += match.score.away;
    away.goalsAgainst += match.score.home;

    if (match.score.home > match.score.away) {
      home.won++;
      home.points += 3;
      away.lost++;
    } else if (match.score.home < match.score.away) {
      away.won++;
      away.points += 3;
      home.lost++;
    } else {
      home.drawn++;
      away.drawn++;
      home.points += 1;
      away.points += 1;
    }
  }

  for (const row of rows.values()) {
    row.goalDifference = row.goalsFor - row.goalsAgainst;
  }

  const byGroup: Record<string, Standing[]> = {};
  for (const row of rows.values()) {
    (byGroup[row.team.group] ??= []).push(row);
  }
  for (const group of Object.keys(byGroup)) {
    byGroup[group].sort(
      (a, b) =>
        b.points - a.points ||
        b.goalDifference - a.goalDifference ||
        b.goalsFor - a.goalsFor ||
        a.team.fifaRank - b.team.fifaRank,
    );
  }
  return byGroup;
}

export interface LeaderRow {
  player: Player;
  team: Team;
  value: number;
}

/** Gather every player together with their team, across all squads. */
async function allPlayersWithTeam(): Promise<{ player: Player; team: Team }[]> {
  const teams = await getTeams();
  const squads = await Promise.all(teams.map((t) => getPlayersByTeam(t.id)));
  return squads.flatMap((squad, i) =>
    squad.map((player) => ({ player, team: teams[i] })),
  );
}

export async function topScorers(limit = 10): Promise<LeaderRow[]> {
  const rows = await allPlayersWithTeam();
  return rows
    .map(({ player, team }) => ({ player, team, value: player.stats.goals }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value || b.player.stats.assists - a.player.stats.assists)
    .slice(0, limit);
}

export async function topAssists(limit = 10): Promise<LeaderRow[]> {
  const rows = await allPlayersWithTeam();
  return rows
    .map(({ player, team }) => ({ player, team, value: player.stats.assists }))
    .filter((row) => row.value > 0)
    .sort((a, b) => b.value - a.value || b.player.stats.goals - a.player.stats.goals)
    .slice(0, limit);
}

export async function topRated(limit = 10): Promise<LeaderRow[]> {
  const rows = await allPlayersWithTeam();
  return rows
    .map(({ player, team }) => ({ player, team, value: player.stats.rating }))
    .sort((a, b) => b.value - a.value)
    .slice(0, limit);
}

export interface TitleOdd {
  team: Team;
  probability: number; // 0-1
}

/**
 * Estimate each team's title probability.
 *
 * Strength = overall rating nudged by recent form, passed through a softmax so
 * the values sum to 1. The temperature controls how sharply stronger teams are
 * favoured. This is a simple, explainable power ranking — not a full bracket
 * Monte Carlo simulation.
 */
export async function titleOdds(): Promise<TitleOdd[]> {
  const teams = await getTeams();
  const temperature = 3;
  const strengths = teams.map((team) => {
    const formPoints = team.form.reduce(
      (sum, r) => sum + (r === "W" ? 3 : r === "D" ? 1 : 0),
      0,
    );
    return { team, strength: team.rating + formPoints * 0.3 };
  });

  const exps = strengths.map((s) => Math.exp(s.strength / temperature));
  const total = exps.reduce((a, b) => a + b, 0);

  return strengths
    .map((s, i) => ({ team: s.team, probability: exps[i] / total }))
    .sort((a, b) => b.probability - a.probability);
}
