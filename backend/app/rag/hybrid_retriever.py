from functools import lru_cache

from langchain_community.retrievers import PineconeHybridSearchRetriever
from pinecone_text.sparse import BM25Encoder

from app.clients.embedding_client import get_embedding_model
from app.clients.pinecone_client import get_index


@lru_cache(maxsize=1)
def get_sparse_encoder() -> BM25Encoder:
    """Initialize and return the cached default BM25 sparse encoder."""
    return BM25Encoder.default()


def get_hybrid_retriever(namespace: str) -> PineconeHybridSearchRetriever:
    """Build a Pinecone hybrid retriever combining dense and BM25 sparse vectors."""
    return PineconeHybridSearchRetriever(
        embeddings=get_embedding_model(),
        sparse_encoder=get_sparse_encoder(),
        index=get_index(),
        namespace=namespace,
        top_k=3,
        alpha=0.7,
        text_key="text",
    )