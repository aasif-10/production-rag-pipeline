import json
from functools import lru_cache

from langchain_core.outputs import Generation
from langchain_redis import RedisSemanticCache

from app.clients.embedding_client import get_embedding_model
from app.core.settings import get_settings


@lru_cache(maxsize=1)
def get_cache_client() -> RedisSemanticCache:
    """Initialize and return the cached RedisSemanticCache client."""
    settings = get_settings()
    return RedisSemanticCache(
        embeddings=get_embedding_model(),
        redis_url=settings.redis_url,
        distance_threshold=0.10,
        ttl=3600,
    )


def get_cached_answer(
    question: str,
    cache_scope: str,
) -> dict | None:
    """Look up a semantically similar cached answer and sources for the given scope."""
    semantic_cache = get_cache_client()
    cached_result = semantic_cache.lookup(
        prompt=question,
        llm_string=cache_scope,
    )

    if not cached_result:
        return None

    return json.loads(cached_result[0].text)


def store_cached_answer(
    question: str,
    cache_scope: str,
    answer: str,
    sources: list,
) -> None:
    """Store an answer and its source citations in the semantic cache."""
    cached_data = {
        "answer": answer,
        "sources": sources,
    }

    semantic_cache = get_cache_client()
    semantic_cache.update(
        prompt=question,
        llm_string=cache_scope,
        return_val=[
            Generation(
                text=json.dumps(cached_data),
            )
        ],
    )
