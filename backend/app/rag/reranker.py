from langchain_core.documents import Document

from app.clients.reranker_client import get_reranker_client
from app.core.observability import trace


@trace("rerank_documents")
def rerank_documents(
    query: str,
    docs: list[Document],
    top_n: int = 3,
) -> list[Document]:
    """Rerank retrieved chunks with Cohere and return the top_n documents."""
    if not docs:
        return []

    co = get_reranker_client()
    response = co.rerank(
        model="rerank-v5.0-fast",
        query=query,
        documents=[doc.page_content for doc in docs],
        top_n=min(top_n, len(docs)),
    )

    return [docs[result.index] for result in response.results]

