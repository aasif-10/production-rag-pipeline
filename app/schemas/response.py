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


class SourceCitation(BaseModel):
    document_id: UUID
    file_name: str
    page_number: int | None = None
    snippet: str


class AskData(BaseModel):
    conversation_id: UUID | None = None
    document_id: UUID
    answer: str
    sources: list[SourceCitation] = []
    created_at: datetime


class AskResponse(BaseModel):
    success: bool
    message: str
    data: AskData

class LoginData(BaseModel):
    user_id: str
    email: str

class LoginResponse(BaseModel):
    success: bool
    message: str
    data: LoginData

class LogoutResponse(BaseModel):
    success: bool
    message: str