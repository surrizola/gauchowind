import type { WindCurrent } from "../types";

const CX = 90;
const CY = 90;
const RING_IN = 62;
const RING_OUT = 72;

function activeTick(tickAngle: number, windDir: number): boolean {
  let diff = ((tickAngle - windDir) % 360 + 360) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff <= 15;
}

export function WindHero({ data }: { data: WindCurrent }) {
  const trendLabel = {
    rising: "Subiendo",
    falling: "Bajando",
    steady: "Estable",
  }[data.trend];

  const trendArrow = data.trend === "rising" ? "↗" : data.trend === "falling" ? "↘" : "→";

  return (
    <section className="wind-hero" aria-label="Viento actual">
      <div className="wind-readings">
        <div className="wind-reading">
          <span className="reading-label">Wind</span>
          <div><strong>{data.speed.toFixed(1)}</strong><span>kn</span></div>
        </div>
        <div className="reading-divider" />
        <div className="wind-reading gust-reading">
          <span className="reading-label">Gust</span>
          <div><strong>{data.gust.toFixed(1)}</strong><span>kn</span></div>
        </div>
        <div className={`trend-badge trend-${data.trend}`}>
          <span aria-hidden="true">{trendArrow}</span> {trendLabel}
        </div>
      </div>

      <div className="compass-wrap">
        <svg viewBox="0 0 180 180" role="img" aria-label={`Dirección ${data.direction_cardinal}, ${data.direction_degrees} grados`}>
          <circle cx={CX} cy={CY} r={RING_OUT + 4} fill="rgba(3, 21, 54, .24)" stroke="#2871b9" strokeWidth={1.5} />
          <line x1={CX} y1={20} x2={CX} y2={160} stroke="rgba(148, 190, 232, .22)" />
          <line x1={20} y1={CY} x2={160} y2={CY} stroke="rgba(148, 190, 232, .22)" />

          {Array.from({ length: 60 }, (_, i) => {
            const angle = i * 6;
            const rad = ((angle - 90) * Math.PI) / 180;
          const active = activeTick(angle, data.direction_degrees);
          return (
            <line
              key={i}
              x1={CX + RING_IN * Math.cos(rad)}
              y1={CY + RING_IN * Math.sin(rad)}
              x2={CX + RING_OUT * Math.cos(rad)}
              y2={CY + RING_OUT * Math.sin(rad)}
              stroke={active ? "#c7f523" : "rgba(151, 190, 228, .5)"}
              strokeWidth={2.8}
              strokeLinecap="round"
            />
          );
        })}

          <text x={CX} y={12} textAnchor="middle" className="compass-cardinal">N</text>
          <text x={CX} y={177} textAnchor="middle" className="compass-cardinal">S</text>
          <text x={174} y={96} textAnchor="middle" className="compass-cardinal">E</text>
          <text x={6} y={96} textAnchor="middle" className="compass-cardinal">O</text>
          <text x={145} y={36} textAnchor="middle" className="compass-intercardinal">NE</text>
          <text x={145} y={151} textAnchor="middle" className="compass-intercardinal">SE</text>
          <text x={35} y={151} textAnchor="middle" className="compass-intercardinal">SO</text>
          <text x={35} y={36} textAnchor="middle" className="compass-intercardinal">NO</text>

          <g transform={`rotate(${data.direction_degrees}, ${CX}, ${CY})`}>
          <polygon
              points={`${CX},${CY - 58} ${CX - 11},${CY - 80} ${CX + 11},${CY - 80}`}
              fill="#c7f523"
              stroke="#061a38"
              strokeWidth={1}
          />
        </g>
          <text x={CX} y={84} textAnchor="middle" className="compass-direction">
            {data.direction_cardinal} · {data.direction_degrees}°
          </text>
        </svg>
      </div>
    </section>
  );
}
