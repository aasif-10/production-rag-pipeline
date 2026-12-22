from functools import lru_cache

from langchain_core.embeddings import Embeddings
from pinecone import Pinecone

from app.core.settings import get_settings

PINECONE_EMBED_BATCH_SIZE = 96


class PineconeInferenceEmbeddings(Embeddings):
    """LangChain Embeddings wrapper backed by Pinecone's hosted Inference API."""

    def __init__(self, api_key: str, model_name: str) -> None:
        self._client = Pinecone(api_key=api_key)
        self._model = model_name.removeprefix("intfloat/")

    def _embed(self, texts: list[str], input_type: str) -> list[list[float]]:
        if not texts:
            return []

        vectors: list[list[float]] = []
        for i in range(0, len(texts), PINECONE_EMBED_BATCH_SIZE):
            batch = texts[i : i + PINECONE_EMBED_BATCH_SIZE]
            response = self._client.inference.embed(
                model=self._model,
                inputs=batch,
                parameters={"input_type": input_type, "truncate": "END"},
            )
            vectors.extend(list(item["values"]) for item in response)
        return vectors

    def embed_documents(self, texts: list[str]) -> list[list[float]]:
        """Embed document chunks using passage input type."""
        return self._embed(texts, input_type="passage")

    def embed_query(self, text: str) -> list[float]:
        """Embed a search query using query input type."""
        return self._embed([text], input_type="query")[0]


@lru_cache(maxsize=1)
def get_embedding_model() -> PineconeInferenceEmbeddings:
    """
    Initialize and return the cached Pinecone Inference embedding client.

    :return: Configured PineconeInferenceEmbeddings instance.
    """
    settings = get_settings()
    return PineconeInferenceEmbeddings(
        api_key=settings.pinecone_api_key,
        model_name=settings.embedding_model,
    )
