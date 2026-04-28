import os
from datetime import datetime
from pathlib import Path

from fastapi import FastAPI, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import FileResponse
from fastapi.staticfiles import StaticFiles

from backend.cache import InMemoryCache
from backend.models import WindResponse, WindCurrent, WindHistory, TideResponse, TideEvent
from backend.scrapers.pilote import fetch_wind_data
from backend.scrapers.tide import fetch_tide_data

app = FastAPI(title="GauchoWind API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_methods=["*"],
    allow_headers=["*"],
)

cache = InMemoryCache()

WIND_TTL = 300  # 5 minutes
TIDE_TTL = 3600  # 1 hour


@app.get("/api/wind", response_model=WindResponse)
async def get_wind(force: bool = Query(False)):
    entry = await cache.get_or_fetch(
        key="wind",
        fetch_fn=fetch_wind_data,
        ttl_seconds=WIND_TTL,
        force=force,
    )
    data = entry.data
    current = data["current"]

    return WindResponse(
        current=WindCurrent(
            speed=current["speed"],
            gust=current["gust"],
            direction_degrees=current["direction_degrees"],
            direction_cardinal=current["direction_cardinal"],
            timestamp=current["date"],
            trend=current["trend"],
        ),
        history=WindHistory(
            wind=data["history"]["wind"],
            gust=data["history"]["gust"],
        ),
        cached_at=entry.fetched_at.isoformat(),
    )


@app.get("/api/tide", response_model=TideResponse)
async def get_tide(force: bool = Query(False)):
    entry = await cache.get_or_fetch(
        key="tide",
        fetch_fn=fetch_tide_data,
        ttl_seconds=TIDE_TTL,
        force=force,
    )
    tide = entry.data

    return TideResponse(
        events=[TideEvent(**e) for e in tide["events"]],
        curve=tide["curve"],
        current_trend=tide["current_trend"],
        date=tide["date"],
        cached_at=entry.fetched_at.isoformat(),
    )


@app.get("/api/health")
async def health():
    return {"status": "ok", "timestamp": datetime.now().isoformat()}


# --- Serve frontend static files in production ---
FRONTEND_DIST = Path(__file__).resolve().parent.parent / "frontend" / "dist"

if FRONTEND_DIST.is_dir():
    app.mount("/assets", StaticFiles(directory=FRONTEND_DIST / "assets"), name="assets")

    # These files must never be cached: the browser must always re-fetch them
    # so the Service Worker update cycle works correctly (especially on iOS PWA).
    _NO_CACHE_FILES = {"sw.js", "registerSW.js", "manifest.webmanifest", "index.html"}
    _NO_CACHE_HEADERS = {
        "Cache-Control": "no-cache, no-store, must-revalidate",
        "Pragma": "no-cache",
        "Expires": "0",
    }

    @app.get("/{full_path:path}")
    async def serve_spa(request: Request, full_path: str):
        """Serve index.html for all non-API routes (SPA fallback)."""
        file_path = FRONTEND_DIST / full_path
        if file_path.is_file():
            headers = _NO_CACHE_HEADERS if file_path.name in _NO_CACHE_FILES else {}
            return FileResponse(file_path, headers=headers)
        return FileResponse(FRONTEND_DIST / "index.html", headers=_NO_CACHE_HEADERS)
