from contextlib import contextmanager
from typing import Callable, TypeVar

from django.core.cache import cache
from django.db import transaction

T = TypeVar("T")

WORKSPACE_CACHE_TTL = 300


def _ns_key(slug: str) -> str:
    return f"ws_ver:{slug}"


def get_workspace_cache_key(slug: str, suffix: str = "detail") -> str:
    version = cache.get(_ns_key(slug))
    if version is None:
        version = 1
        cache.set(_ns_key(slug), version, timeout=None)
    return f"ws:{slug}:v{version}:{suffix}"


def get_or_set_cached(key: str, builder: Callable[[], T], ttl: int = WORKSPACE_CACHE_TTL) -> tuple[T, bool]:
    hit = cache.get(key)
    if hit is not None:
        return hit, True
    value = builder()
    cache.set(key, value, timeout=ttl)
    return value, False


def invalidate_workspace_cache(slug: str) -> None:
    """Commit-safe Redis namespace version bump so failed DB rollbacks never poison cache."""

    def _bump() -> None:
        try:
            cache.incr(_ns_key(slug))
        except ValueError:
            cache.set(_ns_key(slug), 2, timeout=None)
        cache.delete("ws_list:all")

    transaction.on_commit(_bump)


@contextmanager
def workspace_lock(slug: str, timeout: int = 10):
    lock_fn = getattr(cache, "lock", None)
    if callable(lock_fn):
        with lock_fn(f"lock:ws:{slug}", timeout=timeout):
            yield
    else:
        yield
