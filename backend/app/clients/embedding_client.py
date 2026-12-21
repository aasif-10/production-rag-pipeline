from functools import lru_cache

from langchain_huggingface import HuggingFaceEmbeddings

from app.core.settings import get_settings


@lru_cache(maxsize=1)
def get_embedding_model() -> HuggingFaceEmbeddings:
    """
    Initialize and return the cached HuggingFace embedding model instance.

    :return: Configured HuggingFaceEmbeddings instance.
    """
    settings = get_settings()
    return HuggingFaceEmbeddings(
        model_name=settings.embedding_model,
    )
