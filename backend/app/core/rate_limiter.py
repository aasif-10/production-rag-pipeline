from functools import lru_cache

from fastapi import HTTPException, Request, status
from redis import Redis

from app.core.settings import get_settings


@lru_cache(maxsize=1)
def get_rate_limit_redis() -> Redis:
    """Create and cache the Redis client used for rate limiting."""
    settings = get_settings()
    return Redis.from_url(settings.redis_url, decode_responses=True)


def rate_limit(max_requests: int, window_seconds: int):
    """FastAPI dependency enforcing a fixed-window Redis rate limit."""

    def dependency(request: Request) -> None:
        user_id = getattr(request.state, "user_id", None)
        if user_id:
            identifier = f"user:{user_id}"
        else:
            forwarded = request.headers.get("x-forwarded-for")
            ip = (
                forwarded.split(",")[0].strip()
                if forwarded
                else (request.client.host if request.client else "unknown")
            )
            identifier = f"ip:{ip}"

        key = f"rl:{request.url.path}:{identifier}"
        redis = get_rate_limit_redis()

        pipe = redis.pipeline()
        pipe.incr(key)
        pipe.ttl(key)
        count, ttl = pipe.execute()

        if count == 1 or ttl == -1:
            redis.expire(key, window_seconds)

        if count > max_requests:
            raise HTTPException(
                status_code=status.HTTP_429_TOO_MANY_REQUESTS,
                detail="Too many requests. Please try again later.",
            )

    return dependency

