from datetime import datetime, timezone
from pathlib import Path
from uuid import uuid4

from fastapi import APIRouter, File, Request, UploadFile, status

from app.clients.storage import supabase
from app.core.settings import get_settings
from app.schemas.document import DocumentData, DocumentUploadResponse
from app.services.ingestion import ingest_document

router = APIRouter(tags=["upload"])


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

    document_id = str(uuid4())
    filename = file.filename
    extension = Path(filename).suffix.lower()
    storage_path = f"{request.state.user_id}/{document_id}{extension}"
    content = file.file.read()
    content_type = file.content_type or "application/octet-stream"

    supabase.storage.from_(settings.supabase_bucket_name).upload(
        path=storage_path,
        file=content,
        file_options={
            "content-type": content_type,
            "upsert": "false",
        },
    )

    ingest_document(
        document_bytes=content,
        file_type=extension,
        document_id=document_id,
        filename=filename,
        namespace=request.state.user_id,
    )

    return DocumentUploadResponse(
        success=True,
        message="Document uploaded and indexed successfully.",
        data=DocumentData(
            document_id=document_id,
            user_id=request.state.user_id,
            filename=filename,
            status="ready",
            created_at=datetime.now(timezone.utc),
        ),
    )
