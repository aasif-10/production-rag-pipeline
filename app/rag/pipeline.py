from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate

from app.clients.llm import init_llm
from app.rag.retriever import get_retriever
from app.rag.vector_store import get_vector_store


def format_docs(docs: list[Document]) -> str:
    """Join retrieved document contents and source metadata into a context string."""
    sections = []
    for doc in docs:
        meta = doc.metadata
        source = (
            f"document_id={meta.get('document_id')}, "
            f"file_name={meta.get('file_name')}, "
            f"page_number={meta.get('page_number', 'N/A')}"
        )
        sections.append(f"[{source}]\n{doc.page_content}")

    return "\n\n".join(sections)


def rag_pipeline(
    user_query: str,
    document_id: str,
    namespace: str | None = None,
) -> dict:
    """
    Retrieve relevant company document chunks from Pinecone and answer a user query.

    :param user_query: Question to answer from the indexed document.
    :param document_id: Unique identifier of the document to filter retrieval by.
    :param namespace: Optional Pinecone namespace to query.
    :return: Dictionary containing the generated answer and source citations.
    """
    vector_store = get_vector_store(namespace)
    retriever = get_retriever(vector_store, document_id)

    prompt = ChatPromptTemplate.from_template(
        """You are a helpful assistant answering questions strictly from internal company documents.
Use only the context below to answer the question accurately and concisely.
If the context does not contain enough information, respond with "I don't know based on the provided company documents."

Context:
{context}

Question: {question}
Answer:"""
    )

    llm = init_llm()
    rag_chain = prompt | llm | StrOutputParser()

    docs = retriever.invoke(user_query)

    answer = rag_chain.invoke(
        {
            "context": format_docs(docs),
            "question": user_query,
        }
    )

    sources = [
        {
            "document_id": doc.metadata.get("document_id"),
            "file_name": doc.metadata.get("file_name"),
            "page_number": doc.metadata.get("page_number"),
            "snippet": doc.page_content[:200],
        }
        for doc in docs
    ]

    return {"answer": answer, "sources": sources}
