export type Result = "W" | "D" | "L";

export type Position = "GK" | "DF" | "MF" | "FW";

export interface PlayerStats {
  appearances: number;
  goals: number;
  assists: number;
  /** Average match rating out of 10. */
  rating: number;
}

export interface Player {
  id: string;
  teamId: string;
  name: string;
  number: number;
  position: Position;
  age: number;
  club: string;
  /** Short note on the player's role / what makes them dangerous. */
  role: string;
  stats: PlayerStats;
}

export interface Team {
  id: string;
  name: string;
  /** 3-letter country code. */
  code: string;
  /** Flag emoji. */
  flag: string;
  group: string;
  fifaRank: number;
  /** Overall strength 0-100. */
  rating: number;
  /** Attacking strength 0-100. */
  attack: number;
  /** Defensive strength 0-100. */
  defense: number;
  /** Most recent results, newest first. */
  form: Result[];
}

export type MatchStatus = "finished" | "live" | "upcoming";

export interface Match {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  /** ISO datetime (kickoff). */
  kickoff: string;
  venue: string;
  stage: string;
  status: MatchStatus;
  /** Present when status is "live" or "finished". */
  score?: { home: number; away: number };
  /** Minute, present when live. */
  minute?: number;
}
