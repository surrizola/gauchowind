from pydantic import BaseModel
from typing import Literal


class WindCurrent(BaseModel):
    speed: float
    gust: float
    direction_degrees: int
    direction_cardinal: str
    timestamp: str
    trend: Literal["rising", "falling", "steady"]


class WindHistory(BaseModel):
    wind: list[list[float]]
    gust: list[list[float]]


class WindResponse(BaseModel):
    current: WindCurrent
    history: WindHistory
    cached_at: str


class TideEvent(BaseModel):
    type: Literal["high", "low"]
    time: str
    height_m: float


class TideResponse(BaseModel):
    events: list[TideEvent]
    curve: list[list[float]]
    current_trend: Literal["rising", "falling"]
    date: str
    cached_at: str
