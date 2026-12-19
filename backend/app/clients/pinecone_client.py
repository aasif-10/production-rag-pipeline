from pinecone import Pinecone
from pinecone.db_data.index import Index

from app.core.settings import get_settings


def get_index() -> Index:
    """
    Initialize and return the configured Pinecone index client.

    :return: Connected Pinecone Index instance.
    """
    settings = get_settings()
    pc = Pinecone(api_key=settings.pinecone_api_key)
    return pc.Index(host=settings.pinecone_index_host)
