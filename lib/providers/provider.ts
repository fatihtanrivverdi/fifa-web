import type { Team, Player, Match } from "../types";

/**
 * The data-access contract the UI depends on. Both the mock provider and the
 * live API-Football provider implement this, so pages never care where the
 * data comes from.
 */
export interface DataProvider {
  getTeams(): Promise<Team[]>;
  getTeam(id: string): Promise<Team | undefined>;
  getMatches(): Promise<Match[]>;
  getMatch(id: string): Promise<Match | undefined>;
  getPlayersByTeam(teamId: string): Promise<Player[]>;
  getPlayer(id: string): Promise<Player | undefined>;
}
