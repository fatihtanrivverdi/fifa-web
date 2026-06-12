import type { Team, Player, Match, Result, Position, MatchStatus } from "../types";
import type { DataProvider } from "./provider";
import { apiConfig } from "../config";
import { flagFor } from "./flags";

/**
 * Live data provider backed by API-Football (https://www.api-football.com/).
 *
 * Notes:
 * - All requests are server-side and cached via Next.js `fetch` revalidation,
 *   which also de-duplicates identical calls within a single render.
 * - API-Football does not expose abstract attack/defense ratings, so we derive
 *   them from each team's scoring/conceding rate in the standings.
 * - The default host (v3.football.api-sports.io) uses the `x-apisports-key`
 *   header. For the RapidAPI host, set FOOTBALL_API_BASE accordingly.
 */

const clamp = (n: number, lo: number, hi: number) => Math.max(lo, Math.min(hi, n));

async function apiFetch<T = unknown>(
  path: string,
  params: Record<string, string | number>,
): Promise<T[]> {
  const url = new URL(apiConfig.baseUrl + path);
  for (const [k, v] of Object.entries(params)) url.searchParams.set(k, String(v));

  const isRapid = apiConfig.baseUrl.includes("rapidapi");
  const headers: Record<string, string> = isRapid
    ? {
        "x-rapidapi-key": apiConfig.key,
        "x-rapidapi-host": new URL(apiConfig.baseUrl).host,
      }
    : { "x-apisports-key": apiConfig.key };

  const res = await fetch(url, { headers, next: { revalidate: apiConfig.revalidate } });
  if (!res.ok) throw new Error(`API-Football ${res.status} on ${path}`);

  const json = (await res.json()) as { response: T[]; errors?: unknown };
  if (json.errors && !Array.isArray(json.errors) && Object.keys(json.errors).length > 0) {
    throw new Error(`API-Football error on ${path}: ${JSON.stringify(json.errors)}`);
  }
  return json.response ?? [];
}

// ---- Mapping helpers -------------------------------------------------------

function mapPosition(raw: string | null | undefined): Position {
  switch ((raw ?? "").toLowerCase()) {
    case "goalkeeper":
      return "GK";
    case "defender":
      return "DF";
    case "midfielder":
      return "MF";
    case "attacker":
      return "FW";
    default:
      return "MF";
  }
}

function mapForm(form: string | null | undefined): Result[] {
  if (!form) return [];
  // API form is oldest → newest; we want most recent first.
  return form
    .split("")
    .filter((c): c is Result => c === "W" || c === "D" || c === "L")
    .slice(-5)
    .reverse();
}

function mapStatus(short: string): MatchStatus {
  if (["FT", "AET", "PEN", "WO", "AWD"].includes(short)) return "finished";
  if (["1H", "2H", "HT", "ET", "BT", "P", "LIVE", "INT"].includes(short)) return "live";
  return "upcoming";
}

function mapStandingEntry(entry: any, fallbackGroup: string): Team {
  const played = entry.all?.played ?? 0;
  const gf = entry.all?.goals?.for ?? 0;
  const ga = entry.all?.goals?.against ?? 0;
  const gfpg = played > 0 ? gf / played : 1.3;
  const gapg = played > 0 ? ga / played : 1.3;

  const attack = clamp(Math.round(70 + (gfpg - 1.3) * 20), 55, 96);
  const defense = clamp(Math.round(70 + (1.3 - gapg) * 20), 55, 96);

  const groupName: string = entry.group ?? fallbackGroup;
  const groupLetter = groupName.replace(/group\s*/i, "").trim() || fallbackGroup;

  return {
    id: String(entry.team.id),
    name: entry.team.name,
    code: (entry.team.code ?? entry.team.name.slice(0, 3)).toUpperCase(),
    flag: flagFor(entry.team.name),
    group: groupLetter,
    fifaRank: entry.rank ?? 0,
    rating: Math.round((attack + defense) / 2),
    attack,
    defense,
    form: mapForm(entry.form),
  };
}

function mapFixture(item: any): Match {
  const goals = item.goals;
  const hasScore = goals?.home !== null && goals?.home !== undefined;
  const venueName = item.fixture?.venue?.name;
  const venueCity = item.fixture?.venue?.city;

  return {
    id: String(item.fixture.id),
    homeTeamId: String(item.teams.home.id),
    awayTeamId: String(item.teams.away.id),
    kickoff: item.fixture.date,
    venue: [venueName, venueCity].filter(Boolean).join(", ") || "TBD",
    stage: item.league?.round ?? "",
    status: mapStatus(item.fixture.status.short),
    score: hasScore ? { home: goals.home, away: goals.away } : undefined,
    minute: item.fixture.status.elapsed ?? undefined,
  };
}

function mapPlayer(item: any, teamId: string): Player {
  const p = item.player;
  const stat = item.statistics?.[0] ?? {};
  return {
    id: String(p.id),
    teamId,
    name: p.name,
    number: stat.games?.number ?? p.number ?? 0,
    position: mapPosition(stat.games?.position),
    age: p.age ?? 0,
    club: stat.team?.name ?? "—",
    role: `${stat.games?.position ?? "Squad player"} for the national team`,
    stats: {
      appearances: stat.games?.appearences ?? 0,
      goals: stat.goals?.total ?? 0,
      assists: stat.goals?.assists ?? 0,
      rating: stat.games?.rating ? Math.round(Number(stat.games.rating) * 10) / 10 : 0,
    },
  };
}

// ---- Provider --------------------------------------------------------------

const { league, season } = apiConfig;

async function fetchTeams(): Promise<Team[]> {
  const standings = await apiFetch<{ league: { standings: unknown[][] } }>("/standings", {
    league,
    season,
  });
  const groups = standings[0]?.league?.standings ?? [];
  const teams: Team[] = [];
  groups.forEach((group, gi) => {
    const fallback = String.fromCharCode(65 + gi); // A, B, C…
    for (const entry of group) {
      teams.push(mapStandingEntry(entry, fallback));
    }
  });
  return teams;
}

async function fetchSquad(teamId: string): Promise<Player[]> {
  const players: Player[] = [];
  // Cap pages to stay within rate limits; a national squad fits in a couple.
  for (let page = 1; page <= 3; page++) {
    const res = await apiFetch<unknown>("/players", { team: teamId, season, page });
    for (const item of res) players.push(mapPlayer(item, teamId));
    if (res.length < 20) break; // last page
  }
  return players;
}

export const apiFootballProvider: DataProvider = {
  async getTeams() {
    return fetchTeams();
  },
  async getTeam(id) {
    return (await fetchTeams()).find((t) => t.id === id);
  },
  async getMatches() {
    const fixtures = await apiFetch<unknown>("/fixtures", { league, season });
    return fixtures
      .map(mapFixture)
      .sort((a, b) => +new Date(a.kickoff) - +new Date(b.kickoff));
  },
  async getMatch(id) {
    const res = await apiFetch<unknown>("/fixtures", { id });
    return res.length ? mapFixture(res[0]) : undefined;
  },
  async getPlayersByTeam(teamId) {
    return fetchSquad(teamId);
  },
  async getPlayer(id) {
    const res = await apiFetch<{ statistics?: { team?: { id: number } }[] }>("/players", {
      id,
      season,
    });
    if (!res.length) return undefined;
    const teamId = String(res[0].statistics?.[0]?.team?.id ?? "");
    return mapPlayer(res[0], teamId);
  },
};
