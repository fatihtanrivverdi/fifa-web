import type { Team, Player, Match } from "./types";

/**
 * Mock dataset for a World Cup 2026 style tournament.
 * All figures are illustrative and not tied to a live data feed —
 * swap this module for a real football API later without touching the UI.
 */

export const teams: Team[] = [
  {
    id: "arg",
    name: "Argentina",
    code: "ARG",
    flag: "🇦🇷",
    group: "A",
    fifaRank: 1,
    rating: 92,
    attack: 90,
    defense: 86,
    form: ["W", "W", "W", "D", "W"],
  },
  {
    id: "fra",
    name: "France",
    code: "FRA",
    flag: "🇫🇷",
    group: "B",
    fifaRank: 2,
    rating: 91,
    attack: 92,
    defense: 85,
    form: ["W", "W", "L", "W", "W"],
  },
  {
    id: "bra",
    name: "Brazil",
    code: "BRA",
    flag: "🇧🇷",
    group: "C",
    fifaRank: 3,
    rating: 90,
    attack: 91,
    defense: 83,
    form: ["W", "D", "W", "W", "L"],
  },
  {
    id: "eng",
    name: "England",
    code: "ENG",
    flag: "🏴󠁧󠁢󠁥󠁮󠁧󠁿",
    group: "D",
    fifaRank: 4,
    rating: 89,
    attack: 87,
    defense: 86,
    form: ["W", "W", "D", "W", "D"],
  },
  {
    id: "esp",
    name: "Spain",
    code: "ESP",
    flag: "🇪🇸",
    group: "B",
    fifaRank: 5,
    rating: 88,
    attack: 88,
    defense: 84,
    form: ["W", "L", "W", "W", "W"],
  },
  {
    id: "ger",
    name: "Germany",
    code: "GER",
    flag: "🇩🇪",
    group: "C",
    fifaRank: 8,
    rating: 86,
    attack: 85,
    defense: 82,
    form: ["D", "W", "L", "W", "D"],
  },
  {
    id: "por",
    name: "Portugal",
    code: "POR",
    flag: "🇵🇹",
    group: "A",
    fifaRank: 6,
    rating: 87,
    attack: 88,
    defense: 81,
    form: ["W", "W", "W", "L", "W"],
  },
  {
    id: "ned",
    name: "Netherlands",
    code: "NED",
    flag: "🇳🇱",
    group: "D",
    fifaRank: 7,
    rating: 85,
    attack: 84,
    defense: 83,
    form: ["L", "W", "D", "W", "W"],
  },
];

export const players: Player[] = [
  // Argentina
  { id: "arg-1", teamId: "arg", name: "Lionel Messi", number: 10, position: "FW", age: 38, club: "Inter Miami", role: "Captain and creative talisman, drops deep to orchestrate", stats: { appearances: 5, goals: 4, assists: 3, rating: 8.7 } },
  { id: "arg-2", teamId: "arg", name: "Julián Álvarez", number: 9, position: "FW", age: 26, club: "Atlético Madrid", role: "Relentless pressing striker with sharp movement", stats: { appearances: 5, goals: 3, assists: 1, rating: 7.9 } },
  { id: "arg-3", teamId: "arg", name: "Enzo Fernández", number: 24, position: "MF", age: 25, club: "Chelsea", role: "Deep-lying playmaker controlling tempo", stats: { appearances: 5, goals: 1, assists: 2, rating: 7.6 } },
  { id: "arg-4", teamId: "arg", name: "Cristian Romero", number: 13, position: "DF", age: 28, club: "Tottenham", role: "Aggressive ball-winning centre-back", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.4 } },
  { id: "arg-5", teamId: "arg", name: "Emiliano Martínez", number: 23, position: "GK", age: 33, club: "Aston Villa", role: "Shot-stopper and penalty specialist", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.5 } },

  // France
  { id: "fra-1", teamId: "fra", name: "Kylian Mbappé", number: 10, position: "FW", age: 27, club: "Real Madrid", role: "Explosive forward who stretches defences with pace", stats: { appearances: 5, goals: 5, assists: 2, rating: 8.6 } },
  { id: "fra-2", teamId: "fra", name: "Aurélien Tchouaméni", number: 8, position: "MF", age: 26, club: "Real Madrid", role: "Powerful midfield anchor screening the back line", stats: { appearances: 5, goals: 0, assists: 1, rating: 7.5 } },
  { id: "fra-3", teamId: "fra", name: "Antoine Griezmann", number: 7, position: "FW", age: 35, club: "Atlético Madrid", role: "Link-up forward connecting midfield and attack", stats: { appearances: 5, goals: 2, assists: 3, rating: 7.8 } },
  { id: "fra-4", teamId: "fra", name: "William Saliba", number: 17, position: "DF", age: 25, club: "Arsenal", role: "Composed, quick centre-back", stats: { appearances: 5, goals: 1, assists: 0, rating: 7.6 } },
  { id: "fra-5", teamId: "fra", name: "Mike Maignan", number: 1, position: "GK", age: 30, club: "AC Milan", role: "Commanding keeper, strong with feet", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.4 } },

  // Brazil
  { id: "bra-1", teamId: "bra", name: "Vinícius Júnior", number: 7, position: "FW", age: 26, club: "Real Madrid", role: "Direct winger who beats defenders 1v1", stats: { appearances: 5, goals: 4, assists: 2, rating: 8.3 } },
  { id: "bra-2", teamId: "bra", name: "Rodrygo", number: 10, position: "FW", age: 25, club: "Real Madrid", role: "Intelligent forward thriving in big moments", stats: { appearances: 5, goals: 2, assists: 2, rating: 7.7 } },
  { id: "bra-3", teamId: "bra", name: "Bruno Guimarães", number: 8, position: "MF", age: 28, club: "Newcastle", role: "Box-to-box engine breaking up play", stats: { appearances: 5, goals: 1, assists: 1, rating: 7.6 } },
  { id: "bra-4", teamId: "bra", name: "Marquinhos", number: 4, position: "DF", age: 32, club: "PSG", role: "Veteran leader marshalling the defence", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.3 } },
  { id: "bra-5", teamId: "bra", name: "Alisson", number: 1, position: "GK", age: 33, club: "Liverpool", role: "Elite sweeper-keeper", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.5 } },

  // England
  { id: "eng-1", teamId: "eng", name: "Jude Bellingham", number: 10, position: "MF", age: 22, club: "Real Madrid", role: "All-action midfielder arriving late in the box", stats: { appearances: 5, goals: 3, assists: 2, rating: 8.2 } },
  { id: "eng-2", teamId: "eng", name: "Harry Kane", number: 9, position: "FW", age: 32, club: "Bayern Munich", role: "Complete striker who finishes and creates", stats: { appearances: 5, goals: 4, assists: 1, rating: 8.0 } },
  { id: "eng-3", teamId: "eng", name: "Bukayo Saka", number: 7, position: "FW", age: 24, club: "Arsenal", role: "Two-footed winger with end product", stats: { appearances: 5, goals: 2, assists: 3, rating: 7.8 } },
  { id: "eng-4", teamId: "eng", name: "John Stones", number: 5, position: "DF", age: 31, club: "Manchester City", role: "Ball-playing defender comfortable stepping into midfield", stats: { appearances: 5, goals: 0, assists: 1, rating: 7.4 } },
  { id: "eng-5", teamId: "eng", name: "Jordan Pickford", number: 1, position: "GK", age: 32, club: "Everton", role: "Reliable keeper, excellent distribution", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.2 } },

  // Spain
  { id: "esp-1", teamId: "esp", name: "Lamine Yamal", number: 19, position: "FW", age: 18, club: "Barcelona", role: "Generational winger with fearless dribbling", stats: { appearances: 5, goals: 3, assists: 4, rating: 8.4 } },
  { id: "esp-2", teamId: "esp", name: "Rodri", number: 16, position: "MF", age: 29, club: "Manchester City", role: "Metronomic holding midfielder", stats: { appearances: 5, goals: 1, assists: 1, rating: 7.9 } },
  { id: "esp-3", teamId: "esp", name: "Pedri", number: 8, position: "MF", age: 23, club: "Barcelona", role: "Press-resistant creator dictating rhythm", stats: { appearances: 5, goals: 1, assists: 2, rating: 7.7 } },
  { id: "esp-4", teamId: "esp", name: "Robin Le Normand", number: 3, position: "DF", age: 29, club: "Atlético Madrid", role: "Positionally astute centre-back", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.3 } },
  { id: "esp-5", teamId: "esp", name: "Unai Simón", number: 23, position: "GK", age: 28, club: "Athletic Club", role: "Confident keeper in possession", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.2 } },

  // Germany
  { id: "ger-1", teamId: "ger", name: "Florian Wirtz", number: 10, position: "MF", age: 23, club: "Bayer Leverkusen", role: "Silky attacking midfielder unlocking defences", stats: { appearances: 5, goals: 3, assists: 3, rating: 8.1 } },
  { id: "ger-2", teamId: "ger", name: "Jamal Musiala", number: 14, position: "MF", age: 23, club: "Bayern Munich", role: "Mesmeric dribbler in tight spaces", stats: { appearances: 5, goals: 2, assists: 2, rating: 7.9 } },
  { id: "ger-3", teamId: "ger", name: "Kai Havertz", number: 7, position: "FW", age: 27, club: "Arsenal", role: "Versatile forward with clever movement", stats: { appearances: 5, goals: 2, assists: 1, rating: 7.4 } },
  { id: "ger-4", teamId: "ger", name: "Antonio Rüdiger", number: 2, position: "DF", age: 33, club: "Real Madrid", role: "Combative, fast centre-back", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.3 } },
  { id: "ger-5", teamId: "ger", name: "Marc-André ter Stegen", number: 1, position: "GK", age: 34, club: "Barcelona", role: "Technically gifted keeper", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.2 } },

  // Portugal
  { id: "por-1", teamId: "por", name: "Cristiano Ronaldo", number: 7, position: "FW", age: 41, club: "Al Nassr", role: "Talismanic goal-scorer and penalty-box threat", stats: { appearances: 5, goals: 4, assists: 0, rating: 7.8 } },
  { id: "por-2", teamId: "por", name: "Bruno Fernandes", number: 8, position: "MF", age: 31, club: "Manchester United", role: "Creative hub with a wand of a right foot", stats: { appearances: 5, goals: 2, assists: 3, rating: 7.9 } },
  { id: "por-3", teamId: "por", name: "Rafael Leão", number: 15, position: "FW", age: 26, club: "AC Milan", role: "Powerful winger driving from the left", stats: { appearances: 5, goals: 2, assists: 2, rating: 7.6 } },
  { id: "por-4", teamId: "por", name: "Rúben Dias", number: 3, position: "DF", age: 28, club: "Manchester City", role: "Defensive organiser and leader", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.5 } },
  { id: "por-5", teamId: "por", name: "Diogo Costa", number: 22, position: "GK", age: 26, club: "Porto", role: "Agile keeper with quick reflexes", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.3 } },

  // Netherlands
  { id: "ned-1", teamId: "ned", name: "Cody Gakpo", number: 11, position: "FW", age: 27, club: "Liverpool", role: "Direct forward cutting in from the left", stats: { appearances: 5, goals: 3, assists: 1, rating: 7.7 } },
  { id: "ned-2", teamId: "ned", name: "Virgil van Dijk", number: 4, position: "DF", age: 34, club: "Liverpool", role: "Captain and dominant aerial defender", stats: { appearances: 5, goals: 1, assists: 0, rating: 7.6 } },
  { id: "ned-3", teamId: "ned", name: "Frenkie de Jong", number: 21, position: "MF", age: 29, club: "Barcelona", role: "Progressive midfielder gliding past pressure", stats: { appearances: 5, goals: 0, assists: 2, rating: 7.5 } },
  { id: "ned-4", teamId: "ned", name: "Xavi Simons", number: 7, position: "MF", age: 23, club: "RB Leipzig", role: "Energetic creator between the lines", stats: { appearances: 5, goals: 2, assists: 2, rating: 7.6 } },
  { id: "ned-5", teamId: "ned", name: "Bart Verbruggen", number: 1, position: "GK", age: 23, club: "Brighton", role: "Modern keeper comfortable in build-up", stats: { appearances: 5, goals: 0, assists: 0, rating: 7.1 } },
];

export const matches: Match[] = [
  {
    id: "m1",
    homeTeamId: "arg",
    awayTeamId: "ned",
    kickoff: "2026-06-11T19:00:00Z",
    venue: "MetLife Stadium, New Jersey",
    stage: "Group A · Matchday 1",
    status: "finished",
    score: { home: 2, away: 1 },
  },
  {
    id: "m2",
    homeTeamId: "fra",
    awayTeamId: "esp",
    kickoff: "2026-06-12T16:00:00Z",
    venue: "SoFi Stadium, Los Angeles",
    stage: "Group B · Matchday 1",
    status: "live",
    score: { home: 1, away: 1 },
    minute: 67,
  },
  {
    id: "m3",
    homeTeamId: "bra",
    awayTeamId: "ger",
    kickoff: "2026-06-13T19:00:00Z",
    venue: "AT&T Stadium, Dallas",
    stage: "Group C · Matchday 1",
    status: "upcoming",
  },
  {
    id: "m4",
    homeTeamId: "eng",
    awayTeamId: "por",
    kickoff: "2026-06-14T16:00:00Z",
    venue: "Estadio Azteca, Mexico City",
    stage: "Group D · Matchday 1",
    status: "upcoming",
  },
  {
    id: "m5",
    homeTeamId: "esp",
    awayTeamId: "ned",
    kickoff: "2026-06-17T19:00:00Z",
    venue: "BC Place, Vancouver",
    stage: "Group B · Matchday 2",
    status: "upcoming",
  },
  {
    id: "m6",
    homeTeamId: "arg",
    awayTeamId: "fra",
    kickoff: "2026-06-18T19:00:00Z",
    venue: "MetLife Stadium, New Jersey",
    stage: "Group A · Matchday 2",
    status: "upcoming",
  },
  {
    id: "m7",
    homeTeamId: "por",
    awayTeamId: "bra",
    kickoff: "2026-06-20T16:00:00Z",
    venue: "Hard Rock Stadium, Miami",
    stage: "Group C · Matchday 2",
    status: "upcoming",
  },
  {
    id: "m8",
    homeTeamId: "ger",
    awayTeamId: "eng",
    kickoff: "2026-06-21T19:00:00Z",
    venue: "Lincoln Financial Field, Philadelphia",
    stage: "Group D · Matchday 2",
    status: "upcoming",
  },
];

// ---- Accessors -------------------------------------------------------------

export function getTeam(id: string): Team | undefined {
  return teams.find((t) => t.id === id);
}

export function getPlayer(id: string): Player | undefined {
  return players.find((p) => p.id === id);
}

export function getPlayersByTeam(teamId: string): Player[] {
  return players.filter((p) => p.teamId === teamId);
}

export function getMatch(id: string): Match | undefined {
  return matches.find((m) => m.id === id);
}

export function getMatchesForTeam(teamId: string): Match[] {
  return matches.filter((m) => m.homeTeamId === teamId || m.awayTeamId === teamId);
}
