import { DRAW_LABELS } from "../drawMeta";

export default function ResultCard({ drawKey, draw }) {
  const label = DRAW_LABELS[drawKey] || drawKey;
  const balls = draw?.balls || [];
  const mainBalls = balls.slice(0, 6);
  const bonusBall = balls[6];

  return (
    <div className={`result-card result-card--${drawKey}`}>
      <div className="result-card__header">
        <span className="result-card__name">{label}</span>
        <span className="result-card__date">{draw?.date || "—"}</span>
      </div>
      <div className="result-card__balls">
        {mainBalls.map((n, i) => (
          <span key={i} className="ball">
            {n}
          </span>
        ))}
        {bonusBall !== undefined && <span className="ball ball--bonus">{bonusBall}</span>}
      </div>
    </div>
  );
}
