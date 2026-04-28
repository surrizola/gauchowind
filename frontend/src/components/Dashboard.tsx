import { useRef, useState, useCallback } from "react";
import { useWindData } from "../hooks/useWindData";
import { useTideData } from "../hooks/useTideData";
import { WindHero } from "./WindHero";
import { WindChart } from "./WindChart";
import { TideSection } from "./TideSection";
import { LastUpdated } from "./LastUpdated";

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
      {/* Header */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "16px 0 8px",
        }}
      >
        <div>
          <h1
            style={{
              fontSize: 20,
              fontWeight: 700,
              letterSpacing: -0.5,
              margin: 0,
            }}
          >
            Gaucho<span style={{ color: "var(--accent-cyan)" }}>Wind</span>
          </h1>
          <div
            style={{
              fontSize: 13,
              color: "var(--text-secondary)",
              fontWeight: 400,
            }}
          >
            Baglispot
          </div>
        </div>
        {isLoading && (
          <div
            style={{
              fontSize: 11,
              color: "var(--text-muted)",
              animation: "pulse 1.5s infinite",
            }}
          >
            cargando...
          </div>
        )}
      </div>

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

      {/* Wind Hero */}
      {wind.data && (
        <>
          <WindHero data={wind.data.current} />
          <LastUpdated cachedAt={wind.data.cached_at} />
        </>
      )}

      {/* Wind Chart */}
      {wind.data && <WindChart history={wind.data.history} />}

      {/* Tide */}
      {tide.data && <TideSection data={tide.data} />}

      {/* Pull hint at bottom */}
      <div
        style={{
          textAlign: "center",
          fontSize: 11,
          color: "var(--text-muted)",
          padding: "16px 0 4px",
          letterSpacing: 0.5,
        }}
      >
        ↓ arrastra para actualizar
      </div>
    </div>
  );
}
