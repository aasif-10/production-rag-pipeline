from app.core.observability import trace
from app.rag.chunker import split_text
from app.rag.hybrid_retriever import get_hybrid_retriever
from app.rag.parser import parse_documents

@trace("ingest_document", capture_input=False)
def ingest_document(
    document_bytes: bytes,
    file_type: str,
    document_id: str,
    filename: str,
    namespace: str,
) -> int:
    """
    Parse, chunk, and index a document into Pinecone under the given namespace.

    :param document_bytes: Raw bytes of the uploaded document.
    :param file_type: File extension of the document (e.g. ".pdf", ".docx").
    :param document_id: Unique identifier of the document.
    :param filename: Original file name of the document.
    :param namespace: Pinecone namespace (e.g. user ID) for vector isolation.
    """
    documents = parse_documents(document_bytes, file_type, document_id, filename)
    chunks = split_text(documents)

    ids = [f"{document_id}:{i}" for i in range(len(chunks))]

    retriever = get_hybrid_retriever(namespace)
    retriever.add_texts(
        texts=[doc.page_content for doc in chunks],
        metadatas=[doc.metadata for doc in chunks],
        ids=ids,
        namespace=namespace,
    )

    return len(chunks)
