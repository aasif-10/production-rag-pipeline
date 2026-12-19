from langchain_huggingface import HuggingFaceEmbeddings

from app.core.settings import get_settings


def get_embedding_model() -> HuggingFaceEmbeddings:
    """
    Initialize and return the HuggingFace embedding model instance.

    :return: Configured HuggingFaceEmbeddings instance.
    """
    settings = get_settings()
    return HuggingFaceEmbeddings(
        model_name=settings.embedding_model,
    )
