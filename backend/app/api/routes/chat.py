from uuid import uuid4
from datetime import datetime, timezone

from fastapi import APIRouter, Request, status

from app.rag.pipeline import rag_pipeline
from app.schemas.chat import AskData, AskRequest, AskResponse

router = APIRouter(tags=["chat"])


@router.post(
    "/api/ask",
    response_model=AskResponse,
    status_code=status.HTTP_200_OK,
    summary="Ask a question about a document",
)
def ask(http_request: Request, request: AskRequest) -> AskResponse:
    """Answer a question using chunks retrieved from the specified document."""
    if request.conversation_id is None:
        request.conversation_id = str(uuid4())
    
    result = rag_pipeline(
        user_query=request.user_query,
        document_id=str(request.document_id),
        namespace=http_request.state.user_id,
    )

    return AskResponse(
        success=True,
        message="Answer generated successfully.",
        data=AskData(
            conversation_id=request.conversation_id,
            document_id=request.document_id,
            answer=result["answer"],
            sources=result["sources"],
            created_at=datetime.now(timezone.utc),
        ),
    )
