import os
from functools import lru_cache

from langchain_huggingface import HuggingFaceEndpointEmbeddings

from app.core.settings import get_settings


@lru_cache(maxsize=1)
def get_embedding_model() -> HuggingFaceEndpointEmbeddings:
    """
    Initialize and return the cached HuggingFace Inference API embedding client.

    :return: Configured HuggingFaceEndpointEmbeddings instance.
    """
    settings = get_settings()
    token = settings.hf_token or os.getenv("HUGGINGFACEHUB_API_TOKEN")
    return HuggingFaceEndpointEmbeddings(
        model=settings.embedding_model,
        task="feature-extraction",
        huggingfacehub_api_token=token,
    )
