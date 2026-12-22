from langchain_core.documents import Document
from langchain_text_splitters import RecursiveCharacterTextSplitter

from app.core.observability import trace

@trace("split_text")
def split_text(documents: list[Document]) -> list[Document]:
    """
    Split Document objects into smaller chunks.

    :param documents: List of parsed Document objects to split.
    :return: List of chunked Document objects.
    """
    splitter = RecursiveCharacterTextSplitter(
        chunk_size=500,
        chunk_overlap=100,
        separators=["\n\n", "\n", " ", ""],
    )

    return splitter.split_documents(documents)