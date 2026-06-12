export default function ProbBar({
  homeWin,
  draw,
  awayWin,
  homeCode,
  awayCode,
}: {
  homeWin: number;
  draw: number;
  awayWin: number;
  homeCode: string;
  awayCode: string;
}) {
  const pct = (n: number) => `${Math.round(n * 100)}%`;
  return (
    <div>
      <div className="prob-bar">
        <div className="seg-home" style={{ width: pct(homeWin) }} />
        <div className="seg-draw" style={{ width: pct(draw) }} />
        <div className="seg-away" style={{ width: pct(awayWin) }} />
      </div>
      <div className="prob-legend">
        <span>
          {homeCode} <strong>{pct(homeWin)}</strong>
        </span>
        <span>
          Draw <strong>{pct(draw)}</strong>
        </span>
        <span>
          <strong>{pct(awayWin)}</strong> {awayCode}
        </span>
      </div>
    </div>
  );
}
