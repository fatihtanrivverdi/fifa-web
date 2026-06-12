import Link from "next/link";
import {
  computeStandings,
  topScorers,
  topAssists,
  topRated,
  titleOdds,
  type LeaderRow,
} from "@/lib/stats";

export const metadata = {
  title: "Statistics · World Cup AI Predictor",
};

export const revalidate = 60;

function Leaderboard({
  rows,
  unit,
}: {
  rows: LeaderRow[];
  unit: string;
}) {
  return (
    <div className="panel" style={{ marginTop: 0 }}>
      <table className="stat-table">
        <thead>
          <tr>
            <th style={{ width: 32 }}>#</th>
            <th>Player</th>
            <th>Team</th>
            <th style={{ textAlign: "right" }}>{unit}</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.player.id}>
              <td className="muted">{i + 1}</td>
              <td>
                <Link
                  href={`/player/${row.player.id}`}
                  style={{ color: "var(--accent-2)", fontWeight: 600 }}
                >
                  {row.player.name}
                </Link>
              </td>
              <td className="muted">
                <Link href={`/team/${row.team.id}`}>
                  {row.team.flag} {row.team.code}
                </Link>
              </td>
              <td style={{ textAlign: "right", fontWeight: 700 }}>{row.value}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default async function StatsPage() {
  const [standings, scorers, assists, rated, odds] = await Promise.all([
    computeStandings(),
    topScorers(8),
    topAssists(8),
    topRated(8),
    titleOdds(),
  ]);
  const pct = (n: number) => `${(n * 100).toFixed(1)}%`;

  return (
    <>
      <h1 className="page-title">Statistics</h1>
      <p className="subtitle">
        Group standings, scoring races and the model&apos;s title odds.
      </p>

      <div className="section-title">AI title odds</div>
      <div className="panel" style={{ marginTop: 0 }}>
        {odds.map((o) => (
          <div key={o.team.id} style={{ marginBottom: 12 }}>
            <div
              style={{
                display: "flex",
                justifyContent: "space-between",
                fontSize: 14,
                marginBottom: 4,
              }}
            >
              <Link href={`/team/${o.team.id}`}>
                {o.team.flag} {o.team.name}
              </Link>
              <strong>{pct(o.probability)}</strong>
            </div>
            <div className="prob-bar">
              <div
                className="seg-home"
                style={{ width: `${Math.max(o.probability * 100, 1.5)}%` }}
              />
            </div>
          </div>
        ))}
        <p className="muted" style={{ fontSize: 12, marginTop: 14 }}>
          Championship probability from a softmax over each team&apos;s rating and recent
          form. A power ranking, not a full bracket simulation.
        </p>
      </div>

      <div className="section-title">Group standings</div>
      {Object.keys(standings)
        .sort()
        .map((group) => (
          <div key={group} style={{ marginBottom: 18 }}>
            <div className="panel" style={{ marginTop: 0 }}>
              <table className="stat-table">
                <thead>
                  <tr>
                    <th>Group {group}</th>
                    <th style={{ textAlign: "center" }}>P</th>
                    <th style={{ textAlign: "center" }}>W</th>
                    <th style={{ textAlign: "center" }}>D</th>
                    <th style={{ textAlign: "center" }}>L</th>
                    <th style={{ textAlign: "center" }}>GD</th>
                    <th style={{ textAlign: "right" }}>Pts</th>
                  </tr>
                </thead>
                <tbody>
                  {standings[group].map((row) => (
                    <tr key={row.team.id}>
                      <td>
                        <Link href={`/team/${row.team.id}`} style={{ fontWeight: 600 }}>
                          {row.team.flag} {row.team.name}
                        </Link>
                      </td>
                      <td style={{ textAlign: "center" }}>{row.played}</td>
                      <td style={{ textAlign: "center" }}>{row.won}</td>
                      <td style={{ textAlign: "center" }}>{row.drawn}</td>
                      <td style={{ textAlign: "center" }}>{row.lost}</td>
                      <td style={{ textAlign: "center" }}>
                        {row.goalDifference > 0 ? `+${row.goalDifference}` : row.goalDifference}
                      </td>
                      <td style={{ textAlign: "right", fontWeight: 800 }}>{row.points}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        ))}

      <div className="section-title">Golden Boot — top scorers</div>
      <Leaderboard rows={scorers} unit="Goals" />

      <div className="section-title">Top assists</div>
      <Leaderboard rows={assists} unit="Assists" />

      <div className="section-title">Highest rated</div>
      <Leaderboard rows={rated} unit="Rating" />

      <Link href="/" className="back-link">
        ← All matches
      </Link>
    </>
  );
}
