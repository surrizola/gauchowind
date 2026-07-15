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
import type { TideResponse } from "../types";

export function TideSection({ data }: { data: TideResponse }) {
  const curveData = data.curve.map(([hour, height]) => ({
    hour,
    height,
    label: `${Math.floor(hour).toString().padStart(2, "0")}:${Math.round((hour % 1) * 60)
      .toString()
      .padStart(2, "0")}`,
  }));

  const now = new Date();
  const nowHour = now.getHours() + now.getMinutes() / 60;
  const eventPoints = data.events.map((event) => {
    const [hours, minutes] = event.time.split(":").map(Number);
    return { ...event, hour: hours + minutes / 60 };
  });

  return (
    <section className="card chart-card tide-card">
      <div className="chart-heading">
        <h2>Marea de hoy</h2>
      </div>

      {/* Tide curve chart */}
      <div
        style={{
          height: 210,
          borderRadius: 8,
          overflow: "hidden",
          background: "linear-gradient(180deg, #f5fbff 0%, #ffffff 100%)",
          marginBottom: 14,
        }}
      >
        <ResponsiveContainer width="100%" height="100%" initialDimension={{ width: 340, height: 210 }}>
          <AreaChart
            data={curveData}
            margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
          >
            <defs>
              <linearGradient id="tideGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0b70c9" stopOpacity={0.32} />
                <stop offset="100%" stopColor="#0b70c9" stopOpacity={0.04} />
              </linearGradient>
            </defs>
            <XAxis
              dataKey="hour"
              tickFormatter={(h: number) =>
                `${Math.floor(h).toString().padStart(2, "0")}`
              }
              ticks={[0, 4, 8, 12, 16, 20, 24]}
              tick={{ fill: "#5a6478", fontSize: 10 }}
              axisLine={false}
              tickLine={false}
              domain={[0, 24]}
            />
            <YAxis
              tick={{ fill: "#5a6478", fontSize: 9 }}
              axisLine={false}
              tickLine={false}
              tickFormatter={(v) => `${Number(v).toFixed(1)}m`}
              domain={["auto", "auto"]}
              width={40}
            />
            <Tooltip
              contentStyle={{
                background: "#071a3a",
                border: "none",
                borderRadius: 8,
                fontSize: 12,
              }}
              labelFormatter={(label) => {
                const h = Number(label);
                return `${Math.floor(h).toString().padStart(2, "0")}:${Math.round((h % 1) * 60)
                  .toString()
                  .padStart(2, "0")}`;
              }}
              formatter={(value) => [`${Number(value).toFixed(2)} m`, "Altura"]}
            />
            <Area
              type="monotone"
              dataKey="height"
              stroke="#0088aa"
              strokeWidth={3}
              fill="url(#tideGrad)"
              isAnimationActive={false}
            />
            <ReferenceLine
              x={nowHour}
              stroke="#0088aa"
              strokeDasharray="3 3"
              strokeOpacity={0.5}
            />
            {eventPoints.map((event) => (
              <ReferenceDot
                key={`${event.type}-${event.time}`}
                x={event.hour}
                y={event.height_m}
                r={5}
                fill={event.type === "high" ? "#0b70c9" : "#f28b00"}
                stroke="#ffffff"
                strokeWidth={2}
              />
            ))}
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Tide events grid */}
      <div
        className="tide-events"
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr",
          gap: 8,
        }}
      >
        {data.events.map((event, i) => (
          <div
            key={i}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              padding: "10px 12px",
              borderRadius: 10,
              background: "var(--bg-card-alt)",
            }}
          >
            <div
              style={{
                width: 32,
                height: 32,
                borderRadius: 8,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                fontSize: 14,
                background:
                  event.type === "high"
                    ? "rgba(0, 136, 170, 0.2)"
                    : "rgba(90, 100, 120, 0.2)",
                color:
                  event.type === "high"
                    ? "var(--accent-teal)"
                    : "var(--text-secondary)",
              }}
            >
              {event.type === "high" ? "↑" : "↓"}
            </div>
            <div>
              <div style={{ fontSize: 15, fontWeight: 700 }}>{event.time}</div>
              <div style={{ fontSize: 12, color: "var(--text-secondary)" }}>
                {event.height_m} m &middot;{" "}
                {event.type === "high" ? "Plea" : "Baja"}
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Current trend */}
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          gap: 6,
          marginTop: 12,
          fontSize: 13,
          color: "var(--accent-teal)",
          fontWeight: 500,
        }}
      >
        {data.current_trend === "rising" ? "↑" : "↓"} Marea{" "}
        {data.current_trend === "rising" ? "subiendo" : "bajando"}
      </div>
    </section>
  );
}
