from functools import lru_cache

import cohere

from app.core.settings import get_settings


@lru_cache(maxsize=1)
def get_reranker_client() -> cohere.ClientV2:
    """Initialize and return the cached Cohere v2 client for reranking."""
    settings = get_settings()
    return cohere.ClientV2(api_key=settings.cohere_api_key)