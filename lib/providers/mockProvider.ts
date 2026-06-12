import type { DataProvider } from "./provider";
import {
  teams,
  matches,
  getTeam,
  getPlayer,
  getPlayersByTeam,
  getMatch,
} from "../data";

/** Serves the bundled sample dataset. Used by default and as a fallback. */
export const mockProvider: DataProvider = {
  async getTeams() {
    return teams;
  },
  async getTeam(id) {
    return getTeam(id);
  },
  async getMatches() {
    return matches;
  },
  async getMatch(id) {
    return getMatch(id);
  },
  async getPlayersByTeam(teamId) {
    return getPlayersByTeam(teamId);
  },
  async getPlayer(id) {
    return getPlayer(id);
  },
};
