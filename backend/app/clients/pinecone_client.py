from pinecone import Pinecone, ServerlessSpec
from pinecone.db_data.index import Index

from app.core.settings import get_settings


def create_index(name: str = "production-rag-hybrid") -> str:
    """
    Create a standard 1024-dim dense Pinecone index with dotproduct metric
    (required for hybrid search) if it does not already exist and return its host URL.
    """
    settings = get_settings()
    pc = Pinecone(api_key=settings.pinecone_api_key)

    if not pc.has_index(name):
        idx = pc.create_index(
            name=name,
            dimension=1024,
            metric="dotproduct",
            vector_type="dense",
            spec=ServerlessSpec(cloud="aws", region="us-east-1"),
            timeout=settings.pinecone_ready_timeout,
        )
        return idx.host

    return pc.describe_index(name).host


def get_index() -> Index:
    """
    Initialize and return the configured Pinecone index client.

    :return: Connected Pinecone Index instance.
    """
    settings = get_settings()

    pc = Pinecone(api_key=settings.pinecone_api_key)
    return pc.Index(host=settings.pinecone_index_host)
