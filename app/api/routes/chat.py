from datetime import datetime, timezone

from fastapi import APIRouter

from app.rag.pipeline import rag_pipeline
from app.schemas.request import AskRequest
from app.schemas.response import AskData, AskResponse

router = APIRouter(tags=["chat"])


@router.post(
    "/api/ask",
    response_model=AskResponse,
    summary="Ask a question about a document",
)
def ask(request: AskRequest) -> AskResponse:
    """Answer a question using chunks retrieved from the specified document."""
    answer = rag_pipeline(
        user_query=request.user_query,
        document_id=str(request.document_id),
        namespace=request.namespace,
    )

    return AskResponse(
        success=True,
        message="Answer generated successfully.",
        data=AskData(
            query=request.user_query,
            answer=answer,
            document_id=request.document_id,
            sources=[],
            created_at=datetime.now(timezone.utc),
        ),
    )