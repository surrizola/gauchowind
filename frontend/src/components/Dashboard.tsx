import { useRef, useState, useCallback } from "react";
import { useWindData } from "../hooks/useWindData";
import { useTideData } from "../hooks/useTideData";
import { WindHero } from "./WindHero";
import { WindChart } from "./WindChart";
import { TideSection } from "./TideSection";
import { LastUpdated } from "./LastUpdated";
import type { TideEvent } from "../types";

function nextTideEvent(events?: TideEvent[]) {
  if (!events) return null;
  const now = new Date();
  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  return (
    events.find((event) => {
      const [hours, minutes] = event.time.split(":").map(Number);
      return hours * 60 + minutes >= nowMinutes;
    }) ?? events[0]
  );
}

export function Dashboard() {
  const wind = useWindData();
  const tide = useTideData();

  // Pull-to-refresh
  const [pullDistance, setPullDistance] = useState(0);
  const [refreshing, setRefreshing] = useState(false);
  const startY = useRef(0);
  const pulling = useRef(false);

  const handleTouchStart = useCallback((e: React.TouchEvent) => {
    if (window.scrollY === 0) {
      startY.current = e.touches[0].clientY;
      pulling.current = true;
    }
  }, []);

  const handleTouchMove = useCallback((e: React.TouchEvent) => {
    if (!pulling.current) return;
    const diff = e.touches[0].clientY - startY.current;
    if (diff > 0) {
      setPullDistance(Math.min(diff * 0.5, 80));
    }
  }, []);

  const handleTouchEnd = useCallback(async () => {
    if (pullDistance > 50 && !refreshing) {
      setRefreshing(true);
      await Promise.all([wind.refetch(), tide.refetch()]);
      setRefreshing(false);
    }
    setPullDistance(0);
    pulling.current = false;
  }, [pullDistance, refreshing, wind, tide]);

  const isLoading = wind.loading || tide.loading;
  const nextTide = nextTideEvent(tide.data?.events);
  const latestCachedAt = wind.data?.cached_at ?? tide.data?.cached_at;

  return (
    <div
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      style={{
        transform: pullDistance > 0 ? `translateY(${pullDistance}px)` : undefined,
        transition: pullDistance === 0 ? "transform 0.3s ease" : undefined,
      }}
    >
      <header className="app-header">
        <div>
          <h1>
            Gaucho<span style={{ color: "var(--accent-cyan)" }}>Wind</span>
          </h1>
          <div className="spot-name">Baglispot</div>
          {latestCachedAt && (
            <LastUpdated
              cachedAt={latestCachedAt}
              offline={Boolean(wind.error || tide.error)}
            />
          )}
        </div>
        <button
          className={`refresh-button${isLoading || refreshing ? " is-loading" : ""}`}
          type="button"
          aria-label="Actualizar viento y marea"
          disabled={isLoading || refreshing}
          onClick={async () => {
            setRefreshing(true);
            await Promise.all([wind.refetch(), tide.refetch()]);
            setRefreshing(false);
          }}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M20 6v5h-5M4 18v-5h5M18.5 9a7 7 0 0 0-11.7-2.6L4 9m16 6-2.8 2.6A7 7 0 0 1 5.5 15" />
          </svg>
        </button>
      </header>

      {/* Pull indicator */}
      {pullDistance > 10 && (
        <div
          style={{
            textAlign: "center",
            fontSize: 11,
            color: "var(--text-muted)",
            padding: "4px 0",
            opacity: Math.min(pullDistance / 50, 1),
          }}
        >
          {pullDistance > 50
            ? refreshing
              ? "Actualizando..."
              : "↓ soltar para actualizar"
            : "↓ arrastra para actualizar"}
        </div>
      )}

      {/* Error */}
      {(wind.error || tide.error) && (
        <div
          style={{
            textAlign: "center",
            fontSize: 12,
            color: "var(--accent-orange)",
            padding: "8px 0",
          }}
        >
          {wind.error || tide.error}
        </div>
      )}

      {wind.data && (
        <WindHero data={wind.data.current} />
      )}

      {tide.data && nextTide && (
        <section className="tide-summary" aria-label="Resumen de marea">
          <div className="tide-summary-icon" aria-hidden="true">
            <span>{tide.data.current_trend === "rising" ? "↑" : "↓"}</span>
            <svg viewBox="0 0 32 12">
              <path d="M1 3c4-3 7 3 11 0s7 3 11 0 7 0 8 1M1 9c4-3 7 3 11 0s7 3 11 0 7 0 8 1" />
            </svg>
          </div>
          <div className="tide-summary-copy">
            <strong>
              Marea {tide.data.current_trend === "rising" ? "subiendo" : "bajando"}
            </strong>
            <span>Próxima {nextTide.type === "high" ? "plea" : "baja"}</span>
          </div>
          <div className="tide-summary-value">
            <strong>{nextTide.time}</strong>
            <span>{nextTide.height_m.toFixed(2)} m</span>
          </div>
        </section>
      )}

      {/* Wind Chart */}
      {wind.data && <WindChart history={wind.data.history} />}

      {/* Tide */}
      {tide.data && <TideSection data={tide.data} />}

      <div className="pull-hint">
        ↓ arrastra para actualizar
      </div>
    </div>
  );
}
