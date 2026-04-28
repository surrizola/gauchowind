def deg_to_cardinal(deg: float) -> str:
    directions = [
        "N", "NNE", "NE", "ENE", "E", "ESE", "SE", "SSE",
        "S", "SSW", "SW", "WSW", "W", "WNW", "NW", "NNW",
    ]
    index = round(deg / 22.5) % 16
    return directions[index]


def compute_trend(history: list[list[float]], lookback_minutes: int = 60) -> str:
    """Compare average of last 15min vs average from ~60min ago.
    Returns 'rising', 'falling', or 'steady' (threshold: 2 kts).
    """
    if len(history) < 4:
        return "steady"

    now_ts = history[-1][0]
    recent = [v for ts, v in history if now_ts - ts <= 15 * 60 * 1000]
    older = [v for ts, v in history if lookback_minutes * 60 * 1000 >= now_ts - ts > (lookback_minutes - 15) * 60 * 1000]

    if not recent or not older:
        return "steady"

    avg_recent = sum(recent) / len(recent)
    avg_older = sum(older) / len(older)
    diff = avg_recent - avg_older

    if diff > 2:
        return "rising"
    elif diff < -2:
        return "falling"
    return "steady"
