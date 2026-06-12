import Link from "next/link";
import type { Match } from "@/lib/types";
import { getTeam } from "@/lib/source";
import { predictMatch } from "@/lib/predict";
import ProbBar from "./ProbBar";

const statusLabel: Record<Match["status"], string> = {
  live: "Live",
  upcoming: "Upcoming",
  finished: "Full time",
};

function formatKickoff(iso: string): string {
  return new Date(iso).toLocaleString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
    hour: "numeric",
    minute: "2-digit",
    timeZone: "UTC",
    timeZoneName: "short",
  });
}

export default async function MatchCard({ match }: { match: Match }) {
  const [home, away] = await Promise.all([
    getTeam(match.homeTeamId),
    getTeam(match.awayTeamId),
  ]);
  if (!home || !away) return null;

  const prediction = predictMatch(home, away);

  return (
    <Link href={`/match/${match.id}`} className="match-card">
      <div className="match-meta">
        <span>{match.stage}</span>
        <span className={`status-pill status-${match.status}`}>
          {match.status === "live" ? `Live · ${match.minute}'` : statusLabel[match.status]}
        </span>
      </div>

      <div className="fixture">
        <div className="team-side">
          <span className="flag">{home.flag}</span>
          <span className="name">{home.name}</span>
        </div>
        <div className="score">
          {match.score ? (
            <>
              {match.score.home} <span className="vs">–</span> {match.score.away}
            </>
          ) : (
            <span className="vs">vs</span>
          )}
        </div>
        <div className="team-side away">
          <span className="name">{away.name}</span>
          <span className="flag">{away.flag}</span>
        </div>
      </div>

      {match.status !== "finished" && (
        <ProbBar
          homeWin={prediction.homeWin}
          draw={prediction.draw}
          awayWin={prediction.awayWin}
          homeCode={home.code}
          awayCode={away.code}
        />
      )}

      <div className="match-meta" style={{ marginTop: 12, marginBottom: 0 }}>
        <span>{match.venue}</span>
        <span>{formatKickoff(match.kickoff)}</span>
      </div>
    </Link>
  );
}
