from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel


class DocumentData(BaseModel):
    document_id: UUID
    filename: str
    content_type: str
    file_size_bytes: int
    status: Literal["pending", "processing", "ready", "failed"]
    version: int
    created_at: datetime


class DocumentUploadResponse(BaseModel):
    success: bool
    message: str
    data: DocumentData


class SourceCitation(BaseModel):
    document_id: UUID
    file_name: str
    page_number: int | None = None
    snippet: str


class AskData(BaseModel):
    query: str
    answer: str
    document_id: UUID
    sources: list[SourceCitation] = []
    created_at: datetime


class AskResponse(BaseModel):
    success: bool
    message: str
    data: AskData
