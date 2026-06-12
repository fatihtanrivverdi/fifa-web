import "server-only";
import type { Team, Player, Match } from "./types";
import type { DataProvider } from "./providers/provider";
import { mockProvider } from "./providers/mockProvider";
import { apiFootballProvider } from "./providers/apiFootball";
import { apiEnabled } from "./config";

/**
 * Central data access for the app. Pages and components import from here and
 * never touch a specific provider.
 *
 * When DATA_SOURCE=api and a key is set, the live API-Football provider is
 * used; otherwise the bundled mock data. If any live call fails, we fall back
 * to mock data so the site keeps rendering instead of erroring out.
 */

const primary: DataProvider = apiEnabled ? apiFootballProvider : mockProvider;

async function withFallback<T>(
  call: (p: DataProvider) => Promise<T>,
  label: string,
): Promise<T> {
  if (primary === mockProvider) return call(mockProvider);
  try {
    return await call(primary);
  } catch (err) {
    console.error(`[data] live provider failed for ${label}; using mock data.`, err);
    return call(mockProvider);
  }
}

export const getTeams = (): Promise<Team[]> => withFallback((p) => p.getTeams(), "getTeams");

export const getTeam = (id: string): Promise<Team | undefined> =>
  withFallback((p) => p.getTeam(id), "getTeam");

export const getMatches = (): Promise<Match[]> =>
  withFallback((p) => p.getMatches(), "getMatches");

export const getMatch = (id: string): Promise<Match | undefined> =>
  withFallback((p) => p.getMatch(id), "getMatch");

export const getPlayersByTeam = (teamId: string): Promise<Player[]> =>
  withFallback((p) => p.getPlayersByTeam(teamId), "getPlayersByTeam");

export const getPlayer = (id: string): Promise<Player | undefined> =>
  withFallback((p) => p.getPlayer(id), "getPlayer");

/** Derived helper: all matches involving a team, ordered by kickoff. */
export async function getMatchesForTeam(teamId: string): Promise<Match[]> {
  const matches = await getMatches();
  return matches
    .filter((m) => m.homeTeamId === teamId || m.awayTeamId === teamId)
    .sort((a, b) => +new Date(a.kickoff) - +new Date(b.kickoff));
}

/** True when the live API is the active source (useful for UI hints). */
export { apiEnabled };
