/**
 * Offline integration test for the live API-Football provider.
 *
 * The real network host (v3.football.api-sports.io) is outside this
 * environment's egress allowlist, so we cannot hit the live endpoint here.
 * Instead we stub global.fetch with representative API-Football JSON payloads
 * and exercise the *actual* `apiFootballProvider` code end-to-end. This
 * validates the two things that matter for the integration:
 *
 *   1. Request construction — correct base URL, path, query params and the
 *      `x-apisports-key` (or RapidAPI) auth header.
 *   2. Response mapping — that real-shaped API responses map onto the app's
 *      Team / Match / Player domain types correctly.
 *
 * Run with: npx tsx scripts/test-apifootball.ts
 */

// --- Configure the provider BEFORE importing it (config reads env at load) ---
process.env.DATA_SOURCE = "api";
process.env.FOOTBALL_API_KEY = "test-key-123";
process.env.FOOTBALL_API_LEAGUE = "1";
process.env.FOOTBALL_API_SEASON = "2026";

// ---- Tiny assertion helpers ------------------------------------------------
let passed = 0;
let failed = 0;
const failures: string[] = [];

function check(name: string, cond: boolean, detail?: string) {
  if (cond) {
    passed++;
    console.log(`  ✓ ${name}`);
  } else {
    failed++;
    failures.push(name + (detail ? ` — ${detail}` : ""));
    console.log(`  ✗ ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

function eq(name: string, actual: unknown, expected: unknown) {
  check(name, actual === expected, `expected ${JSON.stringify(expected)}, got ${JSON.stringify(actual)}`);
}

// ---- Canned API-Football responses (real response shapes) ------------------
const standingsResponse = [
  {
    league: {
      standings: [
        [
          {
            rank: 1,
            team: { id: 2, name: "France", code: "FRA" },
            all: { played: 3, goals: { for: 8, against: 2 } },
            form: "WWD",
            group: "Group A",
          },
          {
            rank: 2,
            team: { id: 6, name: "Australia" },
            all: { played: 3, goals: { for: 2, against: 5 } },
            form: "LWL",
            group: "Group A",
          },
        ],
        [
          {
            rank: 1,
            team: { id: 10, name: "Brazil", code: "BRA" },
            all: { played: 3, goals: { for: 6, against: 1 } },
            form: "WWW",
            group: "Group B",
          },
        ],
      ],
    },
  },
];

const fixturesResponse = [
  {
    fixture: {
      id: 1001,
      date: "2026-06-11T16:00:00+00:00",
      status: { short: "FT", elapsed: 90 },
      venue: { name: "Estadio Azteca", city: "Mexico City" },
    },
    teams: { home: { id: 2, name: "France" }, away: { id: 6, name: "Australia" } },
    goals: { home: 3, away: 1 },
    league: { round: "Group Stage - 1" },
  },
  {
    fixture: {
      id: 1002,
      date: "2026-06-12T19:00:00+00:00",
      status: { short: "1H", elapsed: 23 },
      venue: { name: "MetLife Stadium", city: null },
    },
    teams: { home: { id: 10, name: "Brazil" }, away: { id: 2, name: "France" } },
    goals: { home: 1, away: 0 },
    league: { round: "Group Stage - 2" },
  },
  {
    fixture: {
      id: 1003,
      date: "2026-06-15T19:00:00+00:00",
      status: { short: "NS", elapsed: null },
      venue: { name: null, city: null },
    },
    teams: { home: { id: 6, name: "Australia" }, away: { id: 10, name: "Brazil" } },
    goals: { home: null, away: null },
    league: { round: "Group Stage - 3" },
  },
];

const playersResponse = [
  {
    player: { id: 501, name: "K. Mbappé", age: 27, number: 10 },
    statistics: [
      {
        team: { id: 2, name: "Real Madrid" },
        games: { number: 10, position: "Attacker", appearences: 3, rating: "8.4" },
        goals: { total: 4, assists: 1 },
      },
    ],
  },
  {
    player: { id: 502, name: "M. Maignan", age: 30 },
    statistics: [
      {
        team: { id: 99, name: "AC Milan" },
        games: { number: 16, position: "Goalkeeper", appearences: 3, rating: "7.1" },
        goals: { total: 0, assists: 0 },
      },
    ],
  },
];

// ---- fetch stub: routes by path, records the last request -------------------
interface Recorded {
  url: string;
  headers: Record<string, string>;
}
const requests: Recorded[] = [];

function jsonResponse(body: unknown) {
  return {
    ok: true,
    status: 200,
    json: async () => body,
  } as unknown as Response;
}

(globalThis as unknown as { fetch: typeof fetch }).fetch = (async (
  input: string | URL | Request,
  init?: RequestInit,
) => {
  const url = typeof input === "string" ? input : input.toString();
  const headers = (init?.headers ?? {}) as Record<string, string>;
  requests.push({ url, headers });
  const u = new URL(url);
  const path = u.pathname;

  if (path.endsWith("/standings")) return jsonResponse({ response: standingsResponse });
  if (path.endsWith("/fixtures")) {
    const id = u.searchParams.get("id");
    if (id) {
      const one = fixturesResponse.filter((f) => String(f.fixture.id) === id);
      return jsonResponse({ response: one });
    }
    return jsonResponse({ response: fixturesResponse });
  }
  if (path.endsWith("/players")) {
    const page = Number(u.searchParams.get("page") ?? "1");
    const id = u.searchParams.get("id");
    if (id) {
      const one = playersResponse.filter((p) => String(p.player.id) === id);
      return jsonResponse({ response: one });
    }
    // Only page 1 returns players; later pages are empty (signals last page).
    return jsonResponse({ response: page === 1 ? playersResponse : [] });
  }
  throw new Error(`Unexpected path in test stub: ${path}`);
}) as typeof fetch;

// ---- Run the suite ----------------------------------------------------------
async function main() {
  // Import AFTER env + fetch stub are in place.
  const { apiFootballProvider } = await import("../lib/providers/apiFootball");
  const { apiEnabled } = await import("../lib/config");

  console.log("\nConfig");
  check("apiEnabled is true when DATA_SOURCE=api and key present", apiEnabled === true);

  console.log("\ngetTeams() — /standings mapping");
  const teams = await apiFootballProvider.getTeams();
  eq("maps all teams across groups", teams.length, 3);
  const france = teams.find((t) => t.id === "2")!;
  check("France parsed", !!france);
  eq("France name", france.name, "France");
  eq("France code from API", france.code, "FRA");
  eq("France group letter stripped from 'Group A'", france.group, "A");
  eq("France fifaRank from standings rank", france.fifaRank, 1);
  // gfpg = 8/3 = 2.67 → attack = round(70 + (2.67-1.3)*20) = round(97.3) clamped to 96
  eq("France attack derived & clamped", france.attack, 96);
  // gapg = 2/3 = 0.67 → defense = round(70 + (1.3-0.67)*20) = round(82.6) = 83
  eq("France defense derived", france.defense, 83);
  eq("France rating = avg(attack,defense)", france.rating, Math.round((france.attack + france.defense) / 2));
  // form 'WWD' oldest→newest, reversed, newest first → D,W,W
  eq("France form reversed newest-first", france.form.join(""), "DWW");
  check("France flag emoji resolved", typeof france.flag === "string" && france.flag.length > 0);

  const australia = teams.find((t) => t.id === "6")!;
  eq("Australia code falls back to name slice (no code field)", australia.code, "AUS");
  eq("Australia in group A (fallback shares group)", australia.group, "A");
  const brazil = teams.find((t) => t.id === "10")!;
  eq("Brazil group B", brazil.group, "B");

  console.log("\ngetTeam(id) — single team");
  const t2 = await apiFootballProvider.getTeam("2");
  eq("getTeam returns matching team", t2?.name, "France");
  const tNone = await apiFootballProvider.getTeam("999");
  eq("getTeam returns undefined for unknown id", tNone, undefined);

  console.log("\ngetMatches() — /fixtures mapping & status");
  const matches = await apiFootballProvider.getMatches();
  eq("maps all fixtures", matches.length, 3);
  eq("sorted by kickoff (earliest first)", matches[0].id, "1001");
  const m1 = matches.find((m) => m.id === "1001")!;
  eq("FT → finished", m1.status, "finished");
  eq("finished score home", m1.score?.home, 3);
  eq("finished score away", m1.score?.away, 1);
  eq("venue 'name, city'", m1.venue, "Estadio Azteca, Mexico City");
  eq("stage from league.round", m1.stage, "Group Stage - 1");
  const m2 = matches.find((m) => m.id === "1002")!;
  eq("1H → live", m2.status, "live");
  eq("live minute from elapsed", m2.minute, 23);
  eq("venue name only when city null", m2.venue, "MetLife Stadium");
  const m3 = matches.find((m) => m.id === "1003")!;
  eq("NS → upcoming", m3.status, "upcoming");
  check("upcoming has no score", m3.score === undefined);
  eq("venue falls back to TBD", m3.venue, "TBD");

  console.log("\ngetMatch(id) — single fixture");
  const single = await apiFootballProvider.getMatch("1002");
  eq("getMatch returns matching fixture", single?.id, "1002");
  eq("getMatch uses id param (no league/season)", new URL(requests.at(-1)!.url).searchParams.get("id"), "1002");

  console.log("\ngetPlayersByTeam() — /players mapping & paging");
  const squad = await apiFootballProvider.getPlayersByTeam("2");
  eq("maps all players from page 1", squad.length, 2);
  const mbappe = squad.find((p) => p.id === "501")!;
  eq("player name", mbappe.name, "K. Mbappé");
  eq("Attacker → FW", mbappe.position, "FW");
  eq("club from statistics.team.name", mbappe.club, "Real Madrid");
  eq("number from games.number", mbappe.number, 10);
  eq("appearances mapped (appearences typo handled)", mbappe.stats.appearances, 3);
  eq("goals mapped", mbappe.stats.goals, 4);
  eq("assists mapped", mbappe.stats.assists, 1);
  eq("rating rounded to 1dp", mbappe.stats.rating, 8.4);
  const keeper = squad.find((p) => p.id === "502")!;
  eq("Goalkeeper → GK", keeper.position, "GK");

  console.log("\ngetPlayer(id) — single player");
  const player = await apiFootballProvider.getPlayer("501");
  eq("getPlayer returns mapped player", player?.name, "K. Mbappé");
  eq("getPlayer derives teamId from statistics.team.id", player?.teamId, "2");

  console.log("\nRequest construction — auth header & params");
  const standingsReq = requests.find((r) => r.url.includes("/standings"))!;
  check("standings hits api-sports base host", standingsReq.url.startsWith("https://v3.football.api-sports.io/standings"));
  eq("sends x-apisports-key header", standingsReq.headers["x-apisports-key"], "test-key-123");
  check("standings carries league param", new URL(standingsReq.url).searchParams.get("league") === "1");
  check("standings carries season param", new URL(standingsReq.url).searchParams.get("season") === "2026");
  check("does NOT send RapidAPI header on direct host", standingsReq.headers["x-rapidapi-key"] === undefined);

  // ---- Summary ----
  console.log(`\n${"=".repeat(48)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log("\nFailures:");
    for (const f of failures) console.log("  - " + f);
    process.exit(1);
  }
  console.log("All assertions passed ✅");
}

main().catch((e) => {
  console.error("Test harness crashed:", e);
  process.exit(1);
});

export {};
