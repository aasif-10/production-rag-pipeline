from langchain_core.documents import Document
from langchain_core.output_parsers import StrOutputParser
from langchain_core.prompts import ChatPromptTemplate, MessagesPlaceholder

from app.clients.llm_client import init_llm
from app.core.observability import trace
from app.rag.hybrid_retriever import get_hybrid_retriever
from app.rag.reranker import rerank_documents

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

@trace("hybrid_retrieve")
def retrieve_chunks(
    user_query: str,
    document_id: str,
    namespace: str,
) -> list[Document]:
    """Retrieve relevant chunks for a document using hybrid dense and sparse search."""
    retriever = get_hybrid_retriever(namespace)
    return retriever.invoke(
        user_query,
        filter={"document_id": {"$eq": document_id}},
    )


@trace("rag_pipeline")
def rag_pipeline(
    user_query: str,
    document_id: str,
    namespace: str,
    chat_history: list | None = None,
) -> dict:
    """
    Retrieve relevant document chunks from Pinecone and answer a user query.

    :param user_query: Question to answer from the indexed document.
    :param document_id: Unique identifier of the document to filter retrieval by.
    :param namespace: Pinecone namespace to query.
    :param chat_history: Optional prior conversation turns for follow-up context.
    :return: Dictionary containing the generated answer and source citations.
    """
    prompt = ChatPromptTemplate.from_messages(
        [
            (
                "system",
                "You are a helpful assistant answering questions strictly from the provided documents.\n"
                "Use only the context below to answer the question accurately and concisely. "
                "Use chat history only to understand follow-up questions, not as a substitute for facts in the documents.\n"
                'If the context does not contain enough information, respond with "I don\'t know based on the provided documents."\n\n'
                "Context:\n{context}",
            ),
            MessagesPlaceholder(variable_name="chat_history"),
            ("human", "{question}"),
        ]
    )

    llm = init_llm()
    rag_chain = prompt | llm | StrOutputParser()

    docs = retrieve_chunks(user_query, document_id, namespace)

    if not docs:
        return {
            "answer": "I don't know based on the provided documents.",
            "sources": [],
        }
        
    reranked_docs = rerank_documents(user_query, docs)

    answer = rag_chain.invoke(
        {
            "context": format_docs(reranked_docs),
            "question": user_query,
            "chat_history": chat_history or [],
        }
    )

    sources = [
        {
            "document_id": doc.metadata.get("document_id"),
            "file_name": doc.metadata.get("file_name"),
            "page_number": doc.metadata.get("page_number"),
            "snippet": doc.page_content[:200],
        }
        for doc in reranked_docs
    ]

    return {"answer": answer, "sources": sources}
