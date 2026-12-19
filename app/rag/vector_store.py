from langchain_pinecone import PineconeVectorStore

from app.clients.embedding_model import get_embedding_model
from app.clients.pinecone_client import get_index


def get_vector_store(namespace: str | None = None) -> PineconeVectorStore:
    """
    Initialize and return a PineconeVectorStore scoped to a namespace.

    :param namespace: Optional Pinecone namespace (e.g. tenant ID) for vector isolation.
    :return: PineconeVectorStore instance backed by the configured index.
    """
    return PineconeVectorStore(
        index=get_index(),
        embedding=get_embedding_model(),
        namespace=namespace,
    )
