import json
import ssl
import urllib.parse

import httpx
from bs4 import BeautifulSoup

from backend.utils import deg_to_cardinal, compute_trend

BASE_URL = "https://meteo.comisionriodelaplata.org/ecsCommand.php"
TELEMETRY_URL = f"{BASE_URL}?c=telemetry/updateTelemetry"
DATA_URL = f"{TELEMETRY_URL}&p=1&p1=2&p2=1&p3=1&p4=update"

HEADERS = {
    "User-Agent": "Mozilla/5.0 (X11; Linux i686) AppleWebKit/537.11 (KHTML, like Gecko) Chrome/23.0.1271.64 Safari/537.11",
    "Accept": "*/*",
    "Connection": "keep-alive",
}


def _create_ssl_context() -> ssl.SSLContext:
    ctx = ssl.create_default_context()
    ctx.check_hostname = False
    ctx.verify_mode = ssl.CERT_NONE
    ctx.set_ciphers("HIGH:!DH:!aNULL")
    ctx.minimum_version = ssl.TLSVersion.TLSv1_2
    ctx.maximum_version = ssl.TLSVersion.TLSv1_2
    # Allow legacy renegotiation for this old server
    try:
        ctx.options |= ssl.OP_LEGACY_SERVER_CONNECT
    except AttributeError:
        # Python < 3.12 fallback
        ctx.options |= 0x4
    return ctx


def _parse_wind_latest(data_full: dict) -> dict:
    html_encoded = data_full["wind"]["latest"]
    html = urllib.parse.unquote(html_encoded)
    soup = BeautifulSoup(html, "lxml")
    tds = soup.find_all("td")

    date_str = tds[0].get_text(strip=True)
    speed = float(tds[1].get_text(strip=True))
    gust = float(tds[2].get_text(strip=True))
    direction_deg = int(float(tds[4].get_text(strip=True)))

    return {
        "date": date_str,
        "speed": speed,
        "gust": gust,
        "direction_degrees": direction_deg,
        "direction_cardinal": deg_to_cardinal(direction_deg),
    }


def _parse_wind_history(data_full: dict) -> dict:
    chart = data_full["wind"]["chart"]["gust"]
    series = chart.get("series", [])
    gust_data = [[ts, float(v)] for ts, v in series[0]["data"]] if len(series) > 0 else []
    wind_data = [[ts, float(v)] for ts, v in series[1]["data"]] if len(series) > 1 else []
    return {"wind": wind_data, "gust": gust_data}


async def fetch_wind_data() -> dict:
    ssl_ctx = _create_ssl_context()

    async with httpx.AsyncClient(verify=ssl_ctx, headers=HEADERS, timeout=30.0) as client:
        # Step 1: get cookies
        resp1 = await client.get(TELEMETRY_URL)
        cookies = resp1.cookies

        # Step 2: fetch data with cookies
        resp2 = await client.get(DATA_URL, cookies=cookies)
        body = resp2.text

    # Parse JSON: strip everything before first '{'
    json_start = body.index("{")
    data_full = json.loads(body[json_start:])

    current = _parse_wind_latest(data_full)
    history = _parse_wind_history(data_full)
    trend = compute_trend(history["wind"])

    return {
        "current": {**current, "trend": trend},
        "history": history,
        "data_full": data_full,
    }
