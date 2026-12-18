from app.rag.chunker import split_text
from app.rag.parser import parse_documents
from app.rag.vector_store import get_vector_store


def ingest_document(
    document_bytes: bytes,
    file_type: str,
    document_id: str,
    filename: str,
    namespace: str | None = None,
) -> None:
    """
    Parse, chunk, and index a document into Pinecone under the given namespace.

    :param document_bytes: Raw bytes of the uploaded document.
    :param file_type: File extension of the document (e.g. ".pdf", ".docx").
    :param document_id: Unique identifier of the document.
    :param filename: Original file name of the document.
    :param namespace: Optional Pinecone namespace (e.g. tenant ID) for vector isolation.
    """
    documents = parse_documents(document_bytes, file_type, document_id, filename)
    chunks = split_text(documents)

    vector_store = get_vector_store(namespace)
    ids = [f"{document_id}:{i}" for i in range(len(chunks))]
    vector_store.add_documents(documents=chunks, ids=ids)
