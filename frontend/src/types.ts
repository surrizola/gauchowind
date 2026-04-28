export interface WindCurrent {
  speed: number;
  gust: number;
  direction_degrees: number;
  direction_cardinal: string;
  timestamp: string;
  trend: "rising" | "falling" | "steady";
}

export interface WindHistory {
  wind: [number, number][];
  gust: [number, number][];
}

export interface WindResponse {
  current: WindCurrent;
  history: WindHistory;
  cached_at: string;
}

export interface TideEvent {
  type: "high" | "low";
  time: string;
  height_m: number;
}

export interface TideResponse {
  events: TideEvent[];
  curve: [number, number][];
  current_trend: "rising" | "falling";
  date: string;
  cached_at: string;
}
