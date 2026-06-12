import Link from "next/link";
import { notFound } from "next/navigation";
import { getTeam, getPlayersByTeam, getMatchesForTeam, getTeams } from "@/lib/source";
import FormRow from "@/components/FormRow";
import MatchCard from "@/components/MatchCard";

export const revalidate = 60;

export async function generateStaticParams() {
  const teams = await getTeams();
  return teams.map((t) => ({ id: t.id }));
}

export default async function TeamPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const team = await getTeam(id);
  if (!team) notFound();

  const [squad, teamMatches] = await Promise.all([
    getPlayersByTeam(team.id),
    getMatchesForTeam(team.id),
  ]);

  const order = { GK: 0, DF: 1, MF: 2, FW: 3 } as const;
  const sortedSquad = [...squad].sort((a, b) => order[a.position] - order[b.position]);

  return (
    <>
      <h1 className="page-title" style={{ display: "flex", alignItems: "center", gap: 12 }}>
        <span style={{ fontSize: 36 }}>{team.flag}</span> {team.name}
      </h1>
      <p className="subtitle">
        FIFA #{team.fifaRank} · Group {team.group} · Overall rating {team.rating}
      </p>

      <div className="big-prob" style={{ gridTemplateColumns: "repeat(3, 1fr)" }}>
        <div className="cell">
          <div className="v">{team.attack}</div>
          <div className="l">Attack</div>
        </div>
        <div className="cell">
          <div className="v">{team.defense}</div>
          <div className="l">Defense</div>
        </div>
        <div className="cell">
          <div className="v" style={{ fontSize: 16, paddingTop: 4 }}>
            <FormRow form={team.form} />
          </div>
          <div className="l">Recent form</div>
        </div>
      </div>

      <div className="section-title">Squad</div>
      <div className="panel" style={{ marginTop: 0 }}>
        <table className="stat-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Player</th>
              <th>Pos</th>
              <th>Age</th>
              <th>Club</th>
              <th style={{ textAlign: "right" }}>G/A</th>
            </tr>
          </thead>
          <tbody>
            {sortedSquad.map((p) => (
              <tr key={p.id}>
                <td className="muted">{p.number}</td>
                <td>
                  <Link href={`/player/${p.id}`} style={{ color: "var(--accent-2)", fontWeight: 600 }}>
                    {p.name}
                  </Link>
                </td>
                <td>
                  <span className="pos-badge">{p.position}</span>
                </td>
                <td className="muted">{p.age}</td>
                <td className="muted">{p.club}</td>
                <td style={{ textAlign: "right" }}>
                  {p.stats.goals}/{p.stats.assists}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="section-title">Fixtures &amp; results</div>
      <div className="match-grid">
        {teamMatches.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>

      <Link href="/" className="back-link">
        ← All matches
      </Link>
    </>
  );
}
