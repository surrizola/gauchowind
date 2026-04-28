import re
import math
from datetime import datetime, timezone, timedelta

import httpx
from bs4 import BeautifulSoup

ART = timezone(timedelta(hours=-3))

TIDE_URL = "https://tablademareas.com/ar/buenos-aires/la-plata"
HEADERS = {
    "User-Agent": "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
    "Accept": "text/html,application/xhtml+xml",
    "Accept-Language": "es-AR,es;q=0.9",
}


async def fetch_tide_data() -> dict:
    async with httpx.AsyncClient(headers=HEADERS, timeout=15.0, follow_redirects=True) as client:
        resp = await client.get(TIDE_URL)
    body = resp.text

    # Extract chart control points: gm.mareas_x[i]=minutes, gm.mareas_y[i]=height_m
    xs = {int(m[0]): int(m[1]) for m in re.findall(r"gm\.mareas_x\[(\d+)\]=(\d+)", body)}
    ys = {int(m[0]): float(m[1]) for m in re.findall(r"gm\.mareas_y\[(\d+)\]=([\d.]+)", body)}

    # Build sorted list of tide extrema points (minutes_from_midnight, height)
    raw_points = sorted(
        [(xs[i], ys[i]) for i in xs if i in ys],
        key=lambda p: p[0],
    )

    # Classify each point as high or low by comparing with neighbors
    events = _classify_events(raw_points)

    # Generate smooth curve via cosine interpolation (96 points = every 15 min)
    curve = _interpolate_curve(raw_points)

    # Current trend
    now_minutes = _now_minutes()
    current_trend = _trend_at(raw_points, now_minutes)

    today = datetime.now(ART).strftime("%Y-%m-%d")

    return {
        "events": events,
        "curve": curve,
        "current_trend": current_trend,
        "date": today,
    }


def _classify_events(points: list[tuple[int, float]]) -> list[dict]:
    """Classify extrema points as alternating high/low tide.

    The site provides 4-6 control points. We deduplicate nearby points
    (within 90 min with same height) then classify as alternating high/low.
    """
    if len(points) < 2:
        return []

    # Deduplicate points that are very close in time and height
    deduped = [points[0]]
    for mins, height in points[1:]:
        prev_mins, prev_h = deduped[-1]
        if abs(mins - prev_mins) < 90 and abs(height - prev_h) < 0.05:
            # Keep the one closest to the actual extremum
            continue
        deduped.append((mins, height))

    # Find global max to anchor classification
    max_idx = max(range(len(deduped)), key=lambda i: deduped[i][1])

    # Classify: max is always "high", then alternate from there
    types = [""] * len(deduped)
    types[max_idx] = "high"
    for i in range(max_idx - 1, -1, -1):
        types[i] = "low" if types[i + 1] == "high" else "high"
    for i in range(max_idx + 1, len(deduped)):
        types[i] = "low" if types[i - 1] == "high" else "high"

    events = []
    for i, (mins, height) in enumerate(deduped):
        hours, mins_remainder = divmod(mins, 60)
        events.append({
            "type": types[i],
            "time": f"{hours:02d}:{mins_remainder:02d}",
            "height_m": round(height, 2),
        })

    return events


def _interpolate_curve(
    points: list[tuple[int, float]], num_points: int = 96
) -> list[list[float]]:
    """Generate a smooth tide curve using cosine interpolation between extrema."""
    if len(points) < 2:
        return []

    curve = []
    for i in range(num_points):
        t = i * 1440 / num_points  # minutes from midnight

        # Find surrounding control points
        before = None
        after = None
        for j, (px, py) in enumerate(points):
            if px <= t:
                before = (px, py)
            if px >= t and after is None:
                after = (px, py)

        if before is None:
            before = points[0]
        if after is None:
            after = points[-1]

        if before[0] == after[0]:
            height = before[1]
        else:
            # Cosine interpolation for smooth tide-like curve
            frac = (t - before[0]) / (after[0] - before[0])
            mu = (1 - math.cos(frac * math.pi)) / 2
            height = before[1] * (1 - mu) + after[1] * mu

        hours = t / 60
        curve.append([round(hours, 2), round(height, 3)])

    return curve


def _now_minutes() -> int:
    now = datetime.now(ART)
    return now.hour * 60 + now.minute


def _trend_at(points: list[tuple[int, float]], now_minutes: int) -> str:
    """Determine if tide is rising or falling at the given time."""
    if len(points) < 2:
        return "rising"

    # Find which segment we're in
    before_idx = 0
    for i, (px, _) in enumerate(points):
        if px <= now_minutes:
            before_idx = i

    after_idx = min(before_idx + 1, len(points) - 1)

    if points[after_idx][1] > points[before_idx][1]:
        return "rising"
    return "falling"
