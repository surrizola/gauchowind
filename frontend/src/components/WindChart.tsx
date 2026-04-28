import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  ReferenceLine,
} from "recharts";
import type { WindHistory } from "../types";

interface ChartPoint {
  time: number;
  wind: number;
  gust: number;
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
    wind: windMap.get(ts) ?? 0,
    gust: gustMap.get(ts) ?? 0,
    label: formatTime(ts),
  }));

  // Show labels every ~3 hours
  const step = Math.max(1, Math.floor(data.length / 4));
  const labelIndices = new Set(
    Array.from({ length: 5 }, (_, i) => Math.min(i * step, data.length - 1))
  );

  // Current time reference line
  const now = Date.now();

  return (
    <div className="card">
      <div className="card-label">Ultimas 12 horas</div>
      <div
        style={{
          height: 200,
          borderRadius: 8,
          overflow: "hidden",
          background: "var(--bg-card-alt)",
        }}
      >
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
          >
            <defs>
              <linearGradient id="windGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0284c7" stopOpacity={0.25} />
                <stop offset="100%" stopColor="#0284c7" stopOpacity={0.03} />
              </linearGradient>
              <linearGradient id="gustGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#d97706" stopOpacity={0.2} />
                <stop offset="100%" stopColor="#d97706" stopOpacity={0.03} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="time"
              tickFormatter={formatTime}
              ticks={data
                .filter((_, i) => labelIndices.has(i))
                .map((d) => d.time)}
              tick={{ fill: "#718096", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
            />
            <YAxis
              tick={{ fill: "#718096", fontSize: 11 }}
              axisLine={false}
              tickLine={false}
              domain={[0, "auto"]}
            />
            <Tooltip
              contentStyle={{
                background: "#ffffff",
                border: "1px solid #e2e8f0",
                borderRadius: 8,
                fontSize: 14,
                color: "#1a202c",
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
              stroke="#d97706"
              strokeWidth={2.5}
              strokeOpacity={0.85}
              fill="url(#gustGrad)"
            />
            <Area
              type="monotone"
              dataKey="wind"
              stroke="#0284c7"
              strokeWidth={3}
              fill="url(#windGrad)"
            />
            {now >= data[0]?.time && now <= data[data.length - 1]?.time && (
              <ReferenceLine
                x={now}
                stroke="#0284c7"
                strokeDasharray="3 3"
                strokeOpacity={0.4}
              />
            )}
          </AreaChart>
        </ResponsiveContainer>
      </div>
      <div
        style={{
          display: "flex",
          gap: 16,
          marginTop: 10,
          fontSize: 12,
          color: "var(--text-secondary)",
        }}
      >
        <span>
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--accent-cyan)",
              marginRight: 5,
            }}
          />
          Wind
        </span>
        <span>
          <span
            style={{
              display: "inline-block",
              width: 8,
              height: 8,
              borderRadius: "50%",
              background: "var(--accent-orange)",
              opacity: 0.6,
              marginRight: 5,
            }}
          />
          Gust
        </span>
      </div>
    </div>
  );
}
