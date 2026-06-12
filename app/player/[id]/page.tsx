import Link from "next/link";
import { notFound } from "next/navigation";
import { getPlayer, getTeam, getTeams, getPlayersByTeam } from "@/lib/source";

export const revalidate = 60;

export async function generateStaticParams() {
  const teams = await getTeams();
  const squads = await Promise.all(teams.map((t) => getPlayersByTeam(t.id)));
  return squads.flat().map((p) => ({ id: p.id }));
}

const positionName: Record<string, string> = {
  GK: "Goalkeeper",
  DF: "Defender",
  MF: "Midfielder",
  FW: "Forward",
};

export default async function PlayerPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const player = await getPlayer(id);
  if (!player) notFound();

  const team = await getTeam(player.teamId);
  if (!team) notFound();

  const stats: { label: string; value: string | number }[] = [
    { label: "Appearances", value: player.stats.appearances },
    { label: "Goals", value: player.stats.goals },
    { label: "Assists", value: player.stats.assists },
    { label: "Avg rating", value: player.stats.rating },
  ];

  return (
    <>
      <h1 className="page-title" style={{ marginBottom: 6 }}>
        {player.name}
      </h1>
      <p className="subtitle">
        <Link href={`/team/${team.id}`} style={{ color: "var(--accent-2)" }}>
          {team.flag} {team.name}
        </Link>{" "}
        · #{player.number} · {positionName[player.position]} · {player.age} yrs · {player.club}
      </p>

      <div className="big-prob" style={{ gridTemplateColumns: "repeat(4, 1fr)" }}>
        {stats.map((s) => (
          <div className="cell" key={s.label}>
            <div className="v">{s.value}</div>
            <div className="l">{s.label}</div>
          </div>
        ))}
      </div>

      <div className="panel">
        <h3>Scouting note</h3>
        <p className="explanation" style={{ marginTop: 0 }}>
          {player.role}.
        </p>
      </div>

      <Link href={`/team/${team.id}`} className="back-link">
        ← Back to {team.name}
      </Link>
    </>
  );
}
