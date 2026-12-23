import logging

from fastapi import APIRouter, File, Request, UploadFile, status

from app.clients.supabase_client import get_supabase_client
from app.core.settings import get_settings
from app.db.document_repo import (
    create_document,
    list_user_documents,
    mark_document_failed,
    mark_document_ready,
)
from app.schemas.document import (
    DocumentData,
    DocumentListResponse,
    DocumentUploadResponse,
)
from app.services.ingestion import ingest_document
from app.utils.document_validation import validate_upload_document

logger = logging.getLogger(__name__)
router = APIRouter(tags=["documents"])


@router.post(
    "/api/upload",
    response_model=DocumentUploadResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Upload and index a document",
)
def upload_document(
    request: Request,
    file: UploadFile = File(...),
) -> DocumentUploadResponse:
    """Upload a document to Supabase Storage and index it in Pinecone."""
    settings = get_settings()
    validated = validate_upload_document(file)

    row = create_document(
        user_id=request.state.user_id,
        filename=validated.filename,
        extension=validated.extension,
    )
    document_id = str(row["id"])
    storage_path = row["storage_path"]
    created_at = row["created_at"]
    uploaded_to_storage = False

    supabase = get_supabase_client()

    try:
        supabase.storage.from_(settings.supabase_bucket_name).upload(
            path=storage_path,
            file=validated.content,
            file_options={
                "content-type": validated.content_type,
                "upsert": "false",
            },
        )
        uploaded_to_storage = True

        chunk_count = ingest_document(
            document_bytes=validated.content,
            file_type=validated.extension,
            document_id=document_id,
            filename=validated.filename,
            namespace=request.state.user_id,
        )

        mark_document_ready(document_id=document_id, chunk_count=chunk_count)
        logger.info(
            "Document uploaded id=%s user=%s filename=%s chunks=%s",
            document_id,
            request.state.user_id,
            validated.filename,
            chunk_count,
        )
    except Exception:
        logger.exception(
            "Document upload failed id=%s user=%s",
            document_id,
            request.state.user_id,
        )
        if uploaded_to_storage:
            try:
                supabase.storage.from_(settings.supabase_bucket_name).remove(
                    [storage_path]
                )
            except Exception:
                pass

        mark_document_failed(document_id=document_id)
        raise

    return DocumentUploadResponse(
        success=True,
        message="Document uploaded and indexed successfully.",
        data=DocumentData(
            document_id=document_id,
            user_id=request.state.user_id,
            filename=validated.filename,
            status="ready",
            created_at=created_at,
        ),
    )


@router.get(
    "/api/documents",
    response_model=DocumentListResponse,
    status_code=status.HTTP_200_OK,
    summary="Return documents",
)
def get_documents(request: Request) -> DocumentListResponse:
    """List ready documents belonging to the authenticated user."""
    rows = list_user_documents(request.state.user_id)
    return DocumentListResponse(
        success=True,
        message="Documents retrieved successfully.",
        data=[DocumentData(**row) for row in rows],
    )
