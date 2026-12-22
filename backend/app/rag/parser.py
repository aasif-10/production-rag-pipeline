from io import BytesIO

from docx import Document as DocxDocument
from langchain_core.documents import Document
from pypdf import PdfReader

from app.core.observability import trace

@trace("parse_documents", capture_input=False)
def parse_documents(
    document_bytes: bytes,
    file_type: str,
    document_id: str,
    filename: str,
) -> list[Document]:
    """
    Parse document bytes into LangChain Document objects based on file type.

    :param document_bytes: Raw bytes of the uploaded document.
    :param file_type: File extension of the document (e.g. ".pdf", ".docx").
    :param document_id: Unique identifier of the document.
    :param filename: Original file name of the document.
    :return: List of Document objects with extracted text and metadata.
    """
    documents: list[Document] = []

    if file_type == ".pdf":
        reader = PdfReader(BytesIO(document_bytes))

        for i, page in enumerate(reader.pages):
            text = (page.extract_text() or "").strip()
            if text:
                documents.append(
                    Document(
                        page_content=text,
                        metadata={
                            "document_id": document_id,
                            "file_name": filename,
                            "page_number": i + 1,
                        },
                    )
                )

    elif file_type == ".docx":
        docx_doc = DocxDocument(BytesIO(document_bytes))
        parts = [p.text.strip() for p in docx_doc.paragraphs if p.text.strip()]

        text = "\n".join(parts)
        if text:
            documents.append(
                Document(
                    page_content=text,
                    metadata={
                        "document_id": document_id,
                        "file_name": filename,
                    },
                )
            )

    else:
        raise ValueError(f"Unsupported file type: {file_type}")

    return documents
