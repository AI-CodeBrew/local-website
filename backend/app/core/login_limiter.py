"""Counts failed logins per caller and locks the caller out after too many.

The counts live in this process's memory. That is enough for the current
deployment (one Fly machine running one gunicorn worker); a restart or deploy
clears them. If the backend ever runs on several machines or workers, each
one keeps its own counts, so move them to the database at that point.
"""

import threading
import time
from typing import Callable

MAX_FAILURES = 3
LOCK_SECONDS = 15 * 60
# Failures older than this no longer count towards a lock.
WINDOW_SECONDS = 15 * 60

_PRUNE_ABOVE = 5_000


class LoginLimiter:
    def __init__(
        self,
        max_failures: int = MAX_FAILURES,
        lock_seconds: int = LOCK_SECONDS,
        window_seconds: int = WINDOW_SECONDS,
        clock: Callable[[], float] = time.monotonic,
    ) -> None:
        self.max_failures = max_failures
        self.lock_seconds = lock_seconds
        self.window_seconds = window_seconds
        self._clock = clock
        self._lock = threading.Lock()
        # key -> [failures, first_failure_at, locked_until]
        self._entries: dict[str, list[float]] = {}

    def _current(self, key: str, now: float) -> list[float] | None:
        """The key's entry, or None once its lock or its failure window has passed."""
        entry = self._entries.get(key)
        if entry is None:
            return None
        failures, first_at, locked_until = entry
        if locked_until:
            if now < locked_until:
                return entry
        elif now - first_at < self.window_seconds:
            return entry
        del self._entries[key]
        return None

    def retry_after(self, key: str) -> int:
        """Whole seconds until the key may try again; 0 if it isn't locked."""
        with self._lock:
            now = self._clock()
            entry = self._current(key, now)
            if not entry or not entry[2]:
                return 0
            return max(1, int(entry[2] - now + 0.999))

    def attempts_left(self, key: str) -> int:
        with self._lock:
            entry = self._current(key, self._clock())
            if not entry:
                return self.max_failures
            if entry[2]:
                return 0
            return max(0, self.max_failures - int(entry[0]))

    def record_failure(self, key: str) -> int:
        """Counts a failed login. Returns the lock's length in seconds if this
        failure locked the key, otherwise 0."""
        with self._lock:
            now = self._clock()
            if len(self._entries) > _PRUNE_ABOVE:
                for k in list(self._entries):
                    self._current(k, now)
            entry = self._current(key, now)
            if entry is None:
                entry = [0, now, 0.0]
                self._entries[key] = entry
            if entry[2]:
                return max(1, int(entry[2] - now + 0.999))
            entry[0] += 1
            if entry[0] >= self.max_failures:
                entry[2] = now + self.lock_seconds
                return self.lock_seconds
            return 0

    def reset(self, key: str) -> None:
        with self._lock:
            self._entries.pop(key, None)
