from fastapi import APIRouter
from fastapi import status
from datetime import datetime, timezone


from app.rag.pipeline import rag_pipeline
from app.schemas.request import AskRequest
from app.schemas.response import AskData, AskResponse

router = APIRouter(tags=["chat"])


@router.post(
    "/api/ask",
    response_model=AskResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Ask a question about a document"
)
def ask(request: AskRequest) -> AskResponse:
    """Answer a question using chunks retrieved from the specified document."""
    result = rag_pipeline(
        user_query=request.user_query,
        document_id=str(request.document_id),
        namespace=request.user_id,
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
