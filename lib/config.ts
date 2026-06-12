/**
 * Runtime configuration, read from environment variables.
 *
 * Nothing here is secret on its own except the API key, which is only ever
 * read server-side (these modules are imported from server components), so it
 * is never exposed to the browser.
 */

export type DataSourceKind = "mock" | "api";

export const dataSource: DataSourceKind =
  process.env.DATA_SOURCE === "api" ? "api" : "mock";

export const apiConfig = {
  /** API-Football key. Get one at https://www.api-football.com/. */
  key: process.env.FOOTBALL_API_KEY ?? "",
  /** Base URL. Direct api-sports.io host by default; override for RapidAPI. */
  baseUrl: process.env.FOOTBALL_API_BASE ?? "https://v3.football.api-sports.io",
  /** League id — 1 is the FIFA World Cup in API-Football. */
  league: Number(process.env.FOOTBALL_API_LEAGUE ?? 1),
  /** Season year. */
  season: Number(process.env.FOOTBALL_API_SEASON ?? 2026),
  /** Seconds between background revalidations of cached API responses. */
  revalidate: Number(process.env.FOOTBALL_API_REVALIDATE ?? 60),
};

/** True when the API source is selected AND a key is present. */
export const apiEnabled = dataSource === "api" && apiConfig.key.length > 0;
