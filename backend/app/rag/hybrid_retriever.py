from functools import lru_cache

from langchain_community.retrievers import PineconeHybridSearchRetriever
from pinecone_text.sparse import BM25Encoder

from app.clients.embedding_client import get_embedding_model
from app.clients.pinecone_client import get_index


@lru_cache(maxsize=1)
def get_sparse_encoder() -> BM25Encoder:
    """Initialize and return a lightweight cached BM25 sparse encoder."""
    return BM25Encoder().set_params(
        avgdl=75.0,
        n_docs=100,
        doc_freq={"indices": [], "values": []},
        b=0.75,
        k1=1.2,
        lower_case=True,
        remove_punctuation=True,
        remove_stopwords=True,
        stem=True,
        language="english",
    )


def get_hybrid_retriever(namespace: str) -> PineconeHybridSearchRetriever:
    """Build a Pinecone hybrid retriever combining dense and BM25 sparse vectors."""
    return PineconeHybridSearchRetriever(
        embeddings=get_embedding_model(),
        sparse_encoder=get_sparse_encoder(),
        index=get_index(),
        namespace=namespace,
        top_k=5,
        alpha=0.7,
        text_key="text",
    )