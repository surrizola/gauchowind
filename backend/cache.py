import asyncio
from datetime import datetime, timedelta
from typing import Any, Callable, Awaitable


class CacheEntry:
    def __init__(self, data: Any, fetched_at: datetime):
        self.data = data
        self.fetched_at = fetched_at


class InMemoryCache:
    def __init__(self):
        self._store: dict[str, CacheEntry] = {}
        self._locks: dict[str, asyncio.Lock] = {}

    def is_fresh(self, key: str, ttl_seconds: int) -> bool:
        entry = self._store.get(key)
        if entry is None:
            return False
        return datetime.now() - entry.fetched_at < timedelta(seconds=ttl_seconds)

    def get(self, key: str) -> CacheEntry | None:
        return self._store.get(key)

    async def get_or_fetch(
        self,
        key: str,
        fetch_fn: Callable[[], Awaitable[Any]],
        ttl_seconds: int = 300,
        force: bool = False,
    ) -> CacheEntry:
        if not force and self.is_fresh(key, ttl_seconds):
            return self._store[key]

        if key not in self._locks:
            self._locks[key] = asyncio.Lock()

        async with self._locks[key]:
            if not force and self.is_fresh(key, ttl_seconds):
                return self._store[key]
            data = await fetch_fn()
            entry = CacheEntry(data, datetime.now())
            self._store[key] = entry
            return entry
