/**
 * Edge-case tests for the API-Football integration: the RapidAPI auth branch,
 * error handling, and the source-level fallback to mock data.
 *
 * Each scenario needs its own env, so we re-import the modules with a
 * cache-busting query string to force re-evaluation under fresh config.
 *
 * Run with: npx tsx scripts/test-apifootball-edge.ts
 */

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

function jsonResponse(body: unknown, ok = true, status = 200) {
  return { ok, status, json: async () => body } as unknown as Response;
}

let bust = 0;
function setFetch(fn: typeof fetch) {
  (globalThis as unknown as { fetch: typeof fetch }).fetch = fn;
}

async function main() {
  // --- Scenario 1: RapidAPI host uses x-rapidapi-* headers -----------------
  console.log("\nRapidAPI host auth branch");
  process.env.DATA_SOURCE = "api";
  process.env.FOOTBALL_API_KEY = "rapid-key";
  process.env.FOOTBALL_API_BASE = "https://api-football-v1.p.rapidapi.com/v3";
  let captured: { url: string; headers: Record<string, string> } | null = null;
  setFetch((async (input: string | URL | Request, init?: RequestInit) => {
    captured = {
      url: typeof input === "string" ? input : input.toString(),
      headers: (init?.headers ?? {}) as Record<string, string>,
    };
    return jsonResponse({ response: [{ league: { standings: [] } }] });
  }) as typeof fetch);
  const mod1 = await import(`../lib/providers/apiFootball?v=${++bust}`);
  await mod1.apiFootballProvider.getTeams();
  check("hits RapidAPI host", !!captured && captured!.url.startsWith("https://api-football-v1.p.rapidapi.com/v3/standings"));
  check("sends x-rapidapi-key header", captured?.headers["x-rapidapi-key"] === "rapid-key");
  check("sends x-rapidapi-host header", captured?.headers["x-rapidapi-host"] === "api-football-v1.p.rapidapi.com");
  check("does NOT send x-apisports-key on RapidAPI host", captured?.headers["x-apisports-key"] === undefined);

  // --- Scenario 2: non-OK HTTP status throws -------------------------------
  console.log("\nError handling");
  process.env.FOOTBALL_API_BASE = "https://v3.football.api-sports.io";
  setFetch((async () => jsonResponse({ message: "rate limit" }, false, 429)) as typeof fetch);
  const mod2 = await import(`../lib/providers/apiFootball?v=${++bust}`);
  let threw = false;
  try {
    await mod2.apiFootballProvider.getTeams();
  } catch (e) {
    threw = e instanceof Error && e.message.includes("429");
  }
  check("throws on non-OK HTTP status (429)", threw);

  // --- Scenario 3: API `errors` object in body throws ----------------------
  setFetch((async () => jsonResponse({ response: [], errors: { token: "invalid key" } })) as typeof fetch);
  const mod3 = await import(`../lib/providers/apiFootball?v=${++bust}`);
  let threwErr = false;
  try {
    await mod3.apiFootballProvider.getMatches();
  } catch (e) {
    threwErr = e instanceof Error && e.message.includes("invalid key");
  }
  check("throws when body carries a non-empty errors object", threwErr);

  // --- Scenario 4: empty errors array is tolerated -------------------------
  setFetch((async () => jsonResponse({ response: [], errors: [] })) as typeof fetch);
  const mod4 = await import(`../lib/providers/apiFootball?v=${++bust}`);
  let ok4 = false;
  try {
    const r = await mod4.apiFootballProvider.getMatches();
    ok4 = Array.isArray(r) && r.length === 0;
  } catch {
    ok4 = false;
  }
  check("tolerates empty errors array (returns [])", ok4);

  // --- Scenario 5: source-level fallback to mock on live failure -----------
  console.log("\nsource.ts fallback safety net");
  setFetch((async () => {
    throw new Error("network down");
  }) as typeof fetch);
  // Silence the expected console.error from withFallback.
  const origErr = console.error;
  console.error = () => {};
  try {
    const src = await import(`../lib/source?v=${++bust}`);
    const teams = await src.getTeams();
    console.error = origErr;
    check("getTeams falls back to mock data when live provider throws", Array.isArray(teams) && teams.length > 0);
    check("apiEnabled exported truthy (api selected with key)", src.apiEnabled === true);
  } finally {
    console.error = origErr;
  }

  console.log(`\n${"=".repeat(48)}`);
  console.log(`Results: ${passed} passed, ${failed} failed`);
  if (failed > 0) {
    console.log("\nFailures:");
    for (const f of failures) console.log("  - " + f);
    process.exit(1);
  }
  console.log("All edge-case assertions passed ✅");
}

main().catch((e) => {
  console.error("Test harness crashed:", e);
  process.exit(1);
});

export {};
