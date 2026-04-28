import type { WindCurrent } from "../types";

const CX = 130;
const CY = 130;
const RING_IN = 83;
const RING_OUT = 97;
const INNER_R = 75;

function activeTick(tickAngle: number, windDir: number): boolean {
  let diff = ((tickAngle - windDir) % 360 + 360) % 360;
  if (diff > 180) diff = 360 - diff;
  return diff <= 15;
}

export function WindHero({ data }: { data: WindCurrent }) {
  return (
    <div className="card" style={{ padding: "20px 16px 16px" }}>
      <div className="card-label">Viento ahora</div>
      <svg
        viewBox="0 0 260 260"
        width="100%"
        style={{ display: "block", maxWidth: 300, margin: "0 auto" }}
      >
        {/* Cardinal labels */}
        <text x={CX} y={16} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1a202c">N</text>
        <text x={CX} y={255} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1a202c">S</text>
        <text x={255} y={135} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1a202c">E</text>
        <text x={5}   y={135} textAnchor="middle" fontSize={20} fontWeight={700} fill="#1a202c">O</text>

        {/* Intercardinal labels */}
        <text x={207} y={40}  textAnchor="middle" fontSize={12} fontWeight={500} fill="#a0aec0">NE</text>
        <text x={207} y={223} textAnchor="middle" fontSize={12} fontWeight={500} fill="#a0aec0">SE</text>
        <text x={53}  y={223} textAnchor="middle" fontSize={12} fontWeight={500} fill="#a0aec0">SO</text>
        <text x={53}  y={40}  textAnchor="middle" fontSize={12} fontWeight={500} fill="#a0aec0">NO</text>

        {/* Compass disc background */}
        <circle cx={CX} cy={CY} r={RING_OUT + 4} fill="#f1f5f9" stroke="#e2e8f0" strokeWidth={1} />

        {/* Axis spokes (cardinal only, subtle) */}
        <line x1={CX} y1={CY - RING_OUT - 4} x2={CX} y2={22}  stroke="#dde3eb" strokeWidth={0.8} />
        <line x1={CX} y1={CY + RING_OUT + 4} x2={CX} y2={238} stroke="#dde3eb" strokeWidth={0.8} />
        <line x1={CY - RING_OUT - 4} y1={CY} x2={22}  y2={CY} stroke="#dde3eb" strokeWidth={0.8} />
        <line x1={CY + RING_OUT + 4} y1={CY} x2={238} y2={CY} stroke="#dde3eb" strokeWidth={0.8} />

        {/* Segmented ring — 60 ticks, active sector highlights wind source */}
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
              stroke={active ? "#a8d700" : "#cbd5e0"}
              strokeWidth={3.5}
              strokeLinecap="round"
            />
          );
        })}

        {/* Inner white circle */}
        <circle cx={CX} cy={CY} r={INNER_R} fill="#ffffff" stroke="#e2e8f0" strokeWidth={0.8} />

        {/* Subtle inner cross */}
        <line x1={CX} y1={CY - INNER_R + 4} x2={CX} y2={CY + INNER_R - 4} stroke="#eef0f3" strokeWidth={0.8} />
        <line x1={CX - INNER_R + 4} y1={CY} x2={CX + INNER_R - 4} y2={CY} stroke="#eef0f3" strokeWidth={0.8} />

        {/* Direction triangle — rotates to where wind comes FROM */}
        <g transform={`rotate(${data.direction_degrees}, ${CX}, ${CY})`}>
          <polygon
            points={`${CX},${CY - 73} ${CX - 16},${CY - 107} ${CX + 16},${CY - 107}`}
            fill="#e53e3e"
          />
        </g>

        {/* Direction label */}
        <text x={CX} y={109} textAnchor="middle" fontSize={13} fontWeight={600} fill="#718096">
          {data.direction_cardinal} {data.direction_degrees}°
        </text>

        {/* Wind speed row — flag icon + value + unit */}
        <g transform="translate(93, 115)">
          <line x1={0} y1={0} x2={0} y2={14} stroke="#718096" strokeWidth={1.5} strokeLinecap="round" />
          <polygon points="0,0 12,4 0,8" fill="#718096" />
        </g>
        <text x={109} y={129} textAnchor="start" fontSize={24} fontWeight={800} fill="#1a202c">
          {data.speed.toFixed(1)}
        </text>
        <text x={170} y={129} textAnchor="start" fontSize={13} fontWeight={700} fill="#2563eb">kn</text>

        {/* Gust speed row — wavy icon + value + unit */}
        <g transform="translate(93, 138)">
          <path d="M0,2 Q3,-1 6,2 Q9,5 12,2"   stroke="#718096" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          <path d="M0,7 Q3,4 6,7 Q9,10 12,7"    stroke="#718096" strokeWidth={1.5} fill="none" strokeLinecap="round" />
          <path d="M2,12 Q5,9 8,12"              stroke="#718096" strokeWidth={1.5} fill="none" strokeLinecap="round" />
        </g>
        <text x={109} y={153} textAnchor="start" fontSize={24} fontWeight={800} fill="#1a202c">
          {data.gust.toFixed(1)}
        </text>
        <text x={170} y={153} textAnchor="start" fontSize={13} fontWeight={700} fill="#2563eb">kn</text>
      </svg>
    </div>
  );
}
