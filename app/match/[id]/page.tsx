import Link from "next/link";
import { notFound } from "next/navigation";
import { getMatch, getTeam, getPlayersByTeam, getMatches } from "@/lib/source";
import { predictMatch } from "@/lib/predict";
import FormRow from "@/components/FormRow";
import ProbBar from "@/components/ProbBar";

export const revalidate = 60;

export async function generateStaticParams() {
  const matches = await getMatches();
  return matches.map((m) => ({ id: m.id }));
}

const pct = (n: number) => `${Math.round(n * 100)}%`;

export default async function MatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const match = await getMatch(id);
  if (!match) notFound();

  const [home, away] = await Promise.all([
    getTeam(match.homeTeamId),
    getTeam(match.awayTeamId),
  ]);
  if (!home || !away) notFound();

  const [homeSquad, awaySquad] = await Promise.all([
    getPlayersByTeam(home.id),
    getPlayersByTeam(away.id),
  ]);
  const prediction = predictMatch(home, away, homeSquad, awaySquad);
  const homeKey = homeSquad.slice(0, 3);
  const awayKey = awaySquad.slice(0, 3);

  const comparison: { label: string; home: number; away: number }[] = [
    { label: "Overall rating", home: home.rating, away: away.rating },
    { label: "Attack", home: home.attack, away: away.attack },
    { label: "Defense", home: home.defense, away: away.defense },
    { label: "FIFA rank", home: home.fifaRank, away: away.fifaRank },
  ];

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 12 }}>
        {home.flag} {home.name} <span className="muted">vs</span> {away.name} {away.flag}
      </h1>
      <p className="subtitle">
        {match.stage} · {match.venue}
      </p>

      {match.score && (
        <div className="score" style={{ fontSize: 40, textAlign: "left" }}>
          {match.score.home} <span className="vs">–</span> {match.score.away}
          {match.status === "live" && (
            <span className="status-pill status-live" style={{ marginLeft: 12, fontSize: 13 }}>
              {match.minute}&apos;
            </span>
          )}
        </div>
      )}

      <div className="panel">
        <h3>AI Prediction</h3>
        <div className="big-prob">
          <div className="cell">
            <div className="v">{pct(prediction.homeWin)}</div>
            <div className="l">{home.code} win</div>
          </div>
          <div className="cell">
            <div className="v">{pct(prediction.draw)}</div>
            <div className="l">Draw</div>
          </div>
          <div className="cell">
            <div className="v">{pct(prediction.awayWin)}</div>
            <div className="l">{away.code} win</div>
          </div>
        </div>

        <ProbBar
          homeWin={prediction.homeWin}
          draw={prediction.draw}
          awayWin={prediction.awayWin}
          homeCode={home.code}
          awayCode={away.code}
        />

        <div className="xg-row">
          <span>
            Expected goals: <strong style={{ color: "var(--text)" }}>{prediction.expectedGoals.home}</strong> – {" "}
            <strong style={{ color: "var(--text)" }}>{prediction.expectedGoals.away}</strong>
          </span>
          <span>
            Most likely score:{" "}
            <strong style={{ color: "var(--text)" }}>
              {prediction.likelyScore.home}–{prediction.likelyScore.away}
            </strong>
          </span>
        </div>

        <p className="explanation">{prediction.explanation}</p>
      </div>

      <div className="section-title">Head-to-head form</div>
      <div className="panel" style={{ marginTop: 0 }}>
        <table className="stat-table">
          <thead>
            <tr>
              <th>{home.name}</th>
              <th style={{ textAlign: "center" }}>Stat</th>
              <th style={{ textAlign: "right" }}>{away.name}</th>
            </tr>
          </thead>
          <tbody>
            {comparison.map((row) => {
              const homeBetter =
                row.label === "FIFA rank" ? row.home < row.away : row.home > row.away;
              const awayBetter =
                row.label === "FIFA rank" ? row.away < row.home : row.away > row.home;
              return (
                <tr key={row.label}>
                  <td style={{ fontWeight: homeBetter ? 800 : 400, color: homeBetter ? "var(--accent)" : undefined }}>
                    {row.home}
                  </td>
                  <td style={{ textAlign: "center" }} className="muted">
                    {row.label}
                  </td>
                  <td
                    style={{
                      textAlign: "right",
                      fontWeight: awayBetter ? 800 : 400,
                      color: awayBetter ? "var(--accent)" : undefined,
                    }}
                  >
                    {row.away}
                  </td>
                </tr>
              );
            })}
            <tr>
              <td>
                <FormRow form={home.form} />
              </td>
              <td style={{ textAlign: "center" }} className="muted">
                Recent form
              </td>
              <td style={{ display: "flex", justifyContent: "flex-end" }}>
                <FormRow form={away.form} />
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div className="section-title">Players to watch</div>
      <div className="cards">
        {[...homeKey, ...awayKey].map((p) => {
          const team = p.teamId === home.id ? home : away;
          return (
            <Link key={p.id} href={`/player/${p.id}`} className="card">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <strong>{p.name}</strong>
                <span className="pos-badge">{p.position}</span>
              </div>
              <div className="muted" style={{ fontSize: 13, margin: "4px 0 10px" }}>
                {team.flag} {team.name} · #{p.number}
              </div>
              <div className="muted" style={{ fontSize: 13 }}>
                ⚽ {p.stats.goals} goals · 🅰️ {p.stats.assists} assists · ⭐ {p.stats.rating}
              </div>
            </Link>
          );
        })}
      </div>

      <Link href="/" className="back-link">
        ← All matches
      </Link>
    </>
  );
}
