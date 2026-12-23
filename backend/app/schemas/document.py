from datetime import datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel


class DocumentData(BaseModel):
    document_id: UUID
    user_id: str
    filename: str
    status: Literal["pending", "processing", "ready", "failed", "retired"]
    created_at: datetime


class DocumentUploadResponse(BaseModel):
    success: bool
    message: str
    data: DocumentData


class DocumentListResponse(BaseModel):
    success: bool
    message: str
    data: list[DocumentData]


class DocumentDeleteResponse(BaseModel):
    success: bool
    message: str
