from langchain_core.vectorstores import VectorStoreRetriever
from langchain_pinecone import PineconeVectorStore


def get_retriever(vector_store: PineconeVectorStore, doc_id: str) -> VectorStoreRetriever:
    """
    Create a similarity retriever from the given Pinecone vector store filtered by document ID.

    :param vector_store: Pinecone vector store to build the retriever from.
    :param doc_id: Document ID used to filter retrieved chunks.
    :return: Similarity-search retriever configured with k=3.
    """
    return vector_store.as_retriever(
        search_type="similarity",
        search_kwargs={
            "k": 3,
            "filter": {
                "document_id": {"$eq": doc_id}
            },
        },
    )
