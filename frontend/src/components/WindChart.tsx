import { useState } from "react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
  ReferenceDot,
} from "recharts";
import type { WindHistory } from "../types";

interface ChartPoint {
  time: number;
  wind: number | null;
  gust: number | null;
  label: string;
}

function formatTime(ts: number): string {
  const d = new Date(ts);
  return `${d.getHours().toString().padStart(2, "0")}:${d.getMinutes().toString().padStart(2, "0")}`;
}

export function WindChart({ history }: { history: WindHistory }) {
  // Merge wind and gust into chart data
  const windMap = new Map(history.wind.map(([ts, v]) => [ts, v]));
  const gustMap = new Map(history.gust.map(([ts, v]) => [ts, v]));

  const allTimestamps = [
    ...new Set([...windMap.keys(), ...gustMap.keys()]),
  ].sort();

  const data: ChartPoint[] = allTimestamps.map((ts) => ({
    time: ts,
    wind: windMap.get(ts) ?? null,
    gust: gustMap.get(ts) ?? null,
    label: formatTime(ts),
  }));

  // Show labels every ~3 hours
  const step = Math.max(1, Math.floor(data.length / 4));
  const labelIndices = new Set(
    Array.from({ length: 5 }, (_, i) => Math.min(i * step, data.length - 1))
  );

  // Current time reference line
  const [now] = useState(() => Date.now());
  const latest = data[data.length - 1];

  return (
    <section className="card chart-card">
      <div className="chart-heading">
        <h2>Evolución del viento <span>· 12 h</span></h2>
        <div className="chart-legend" aria-label="Leyenda">
          <span className="wind-key">Wind (kn)</span>
          <span className="gust-key">Gust (kn)</span>
        </div>
      </div>
      <div className="wind-chart-container">
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 340, height: 245 }}>
          <AreaChart
            data={data}
            margin={{ top: 12, right: 12, left: -18, bottom: 0 }}
          >
            <defs>
              <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#078bd3" stopOpacity={0.12} /><stop offset="100%" stopColor="#078bd3" stopOpacity={0} /></linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tickFormatter={formatTime}
              ticks={data
                .filter((_, i) => labelIndices.has(i))
                .map((d) => d.time)}
              tick={{ fill: "#64748b", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#718096", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={[0, "auto"]}
              width={38}
            />
            <Tooltip
              contentStyle={{
                background: "#071a3a",
                border: "none",
                borderRadius: 10,
                fontSize: 14,
                color: "#ffffff",
              }}
              labelFormatter={(label) => formatTime(label as number)}
              formatter={(value, name) => [
                `${Number(value).toFixed(1)} kts`,
                name === "gust" ? "Gust" : "Wind",
              ]}
            />
            <Area
              type="monotone"
              dataKey="gust"
              stroke="#f28b00"
              strokeWidth={2.5}
              fill="none"
              connectNulls
              isAnimationActive={false}
            />
            <Area
              type="monotone"
              dataKey="wind"
              stroke="#078bd3"
              strokeWidth={3}
              fill="url(#windGrad)"
              connectNulls
              isAnimationActive={false}
            />
            {now >= data[0]?.time && now <= data[data.length - 1]?.time && (
              <ReferenceLine
                x={now}
                stroke="#0284c7"
                strokeDasharray="3 3"
                strokeOpacity={0.4}
              />
            )}
            {latest?.wind != null && (
              <ReferenceDot x={latest.time} y={latest.wind} r={5} fill="#078bd3" stroke="#dff4ff" strokeWidth={4} />
            )}
            {latest?.gust != null && (
              <ReferenceDot x={latest.time} y={latest.gust} r={5} fill="#f28b00" stroke="#fff1dc" strokeWidth={4} />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
