import logging
from uuid import UUID

from fastapi import APIRouter, Depends, HTTPException, Request, status

from app.core.rate_limiter import rate_limit
from app.db.chat_repo import (
    delete_user_conversation,
    fetch_document_chat_context,
    list_conversation_messages,
    list_user_conversations,
    save_chat_turn,
)
from app.rag.pipeline import rag_pipeline
from app.schemas.chat import (
    AskData,
    AskRequest,
    AskResponse,
    ChatTurnData,
    ConversationDeleteResponse,
    ConversationListResponse,
    ConversationMessagesData,
    ConversationMessagesResponse,
    ConversationSummary,
)
from app.services.semantic_cache import get_cached_answer, store_cached_answer

logger = logging.getLogger(__name__)
router = APIRouter(tags=["chat"])


@router.post(
    "/api/ask",
    response_model=AskResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask a question about a document",
    dependencies=[Depends(rate_limit(20, 60))],
)
def ask(http_request: Request, request: AskRequest) -> AskResponse:
    """Answer a question using chunks retrieved from the specified document."""
    check_status, chat_history = fetch_document_chat_context(
        document_id=request.document_id,
        user_id=http_request.state.user_id,
        conversation_id=request.conversation_id,
    )
    if check_status == "document_not_found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Document not found.",
        )
    if check_status == "conversation_not_found":
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    cache_scope = (
        f"rag-v1|"
        f"user_id={http_request.state.user_id}|"
        f"document_id={request.document_id}"
    )

    cache_result = get_cached_answer(request.user_query, cache_scope)

    if cache_result:
        result = cache_result
        response_message = "Answer retrieved from cache."
    else:
        result = rag_pipeline(
            user_query=request.user_query,
            document_id=str(request.document_id),
            namespace=http_request.state.user_id,
            chat_history=chat_history,
        )
        store_cached_answer(
            request.user_query,
            cache_scope,
            result["answer"],
            result["sources"],
        )
        response_message = "Answer generated successfully."

    saved = save_chat_turn(
        user_id=http_request.state.user_id,
        conversation_id=request.conversation_id,
        document_id=request.document_id,
        question=request.user_query,
        answer=result["answer"],
        sources=result["sources"],
    )
    logger.info(
        "Answered query user=%s convo=%s doc=%s sources=%s cached=%s",
        http_request.state.user_id,
        saved["conversation_id"],
        request.document_id,
        len(result["sources"]),
        bool(cache_result),
    )

    return AskResponse(
        success=True,
        message=response_message,
        data=AskData(
            conversation_id=saved["conversation_id"],
            document_id=request.document_id,
            answer=result["answer"],
            sources=result["sources"],
            created_at=saved["created_at"],
        ),
    )


@router.get(
    "/api/conversations",
    response_model=ConversationListResponse,
    status_code=status.HTTP_200_OK,
    summary="Return user conversations",
)
def get_conversations(http_request: Request) -> ConversationListResponse:
    """List saved conversations belonging to the authenticated user."""
    rows = list_user_conversations(http_request.state.user_id)
    return ConversationListResponse(
        success=True,
        message="Conversations retrieved successfully.",
        data=[ConversationSummary(**row) for row in rows],
    )


@router.get(
    "/api/conversations/{conversation_id}/messages",
    response_model=ConversationMessagesResponse,
    status_code=status.HTTP_200_OK,
    summary="Return messages in a conversation",
)
def get_conversation_messages(
    http_request: Request,
    conversation_id: UUID,
) -> ConversationMessagesResponse:
    """Return chronological Q&A turns for a conversation belonging to the authenticated user."""
    convo, rows = list_conversation_messages(
        conversation_id=conversation_id,
        user_id=http_request.state.user_id,
    )
    if not convo:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    return ConversationMessagesResponse(
        success=True,
        message="Conversation messages retrieved successfully.",
        data=ConversationMessagesData(
            conversation_id=conversation_id,
            document_id=convo["document_id"],
            messages=[ChatTurnData(**row) for row in rows],
        ),
    )


@router.delete(
    "/api/conversations/{conversation_id}",
    response_model=ConversationDeleteResponse,
    status_code=status.HTTP_200_OK,
    summary="Delete a conversation",
)
def delete_conversation(
    http_request: Request,
    conversation_id: UUID,
) -> ConversationDeleteResponse:
    """Delete a conversation and its messages belonging to the authenticated user."""
    user_id = http_request.state.user_id
    deleted = delete_user_conversation(
        conversation_id=conversation_id,
        user_id=user_id,
    )
    if not deleted:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Conversation not found.",
        )

    logger.info("Conversation deleted id=%s user=%s", conversation_id, user_id)

    return ConversationDeleteResponse(
        success=True,
        message="Conversation deleted successfully.",
    )
