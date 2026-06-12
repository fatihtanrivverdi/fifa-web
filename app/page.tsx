import Link from "next/link";
import { getMatches, getTeams } from "@/lib/source";
import MatchCard from "@/components/MatchCard";
import FormRow from "@/components/FormRow";

export const revalidate = 60;

export default async function HomePage() {
  const [matches, teams] = await Promise.all([getMatches(), getTeams()]);

  const live = matches.filter((m) => m.status === "live");
  const upcoming = matches.filter((m) => m.status === "upcoming");
  const finished = matches.filter((m) => m.status === "finished");

  const ranked = [...teams].sort((a, b) => a.fifaRank - b.fifaRank);

  return (
    <>
      <h1 className="page-title">Matches</h1>
      <p className="subtitle">
        Fixtures, squads and AI-driven predictions for the World Cup. Tap any match for a full breakdown.
      </p>

      {live.length > 0 && (
        <>
          <div className="section-title">Live now</div>
          <div className="match-grid">
            {live.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </>
      )}

      <div className="section-title">Upcoming</div>
      <div className="match-grid">
        {upcoming.map((m) => (
          <MatchCard key={m.id} match={m} />
        ))}
      </div>

      {finished.length > 0 && (
        <>
          <div className="section-title">Results</div>
          <div className="match-grid">
            {finished.map((m) => (
              <MatchCard key={m.id} match={m} />
            ))}
          </div>
        </>
      )}

      <div className="section-title">Teams</div>
      <div className="cards">
        {ranked.map((t) => (
          <Link key={t.id} href={`/team/${t.id}`} className="card">
            <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
              <span style={{ fontSize: 28 }}>{t.flag}</span>
              <div>
                <div style={{ fontWeight: 700 }}>{t.name}</div>
                <div className="muted" style={{ fontSize: 12 }}>
                  FIFA #{t.fifaRank} · Group {t.group}
                </div>
              </div>
            </div>
            <FormRow form={t.form} />
          </Link>
        ))}
      </div>

      <p className="disclaimer">
        Predictions are produced by a transparent Poisson statistical model using illustrative
        sample data. They are for entertainment and demonstration only — not betting advice.
      </p>
    </>
  );
}
