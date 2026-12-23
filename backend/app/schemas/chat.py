from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, StringConstraints


class AskRequest(BaseModel):
    user_query: Annotated[
        str,
        StringConstraints(
            strip_whitespace=True,
            min_length=1,
            max_length=2000,
        ),
    ]
    document_id: UUID
    conversation_id: UUID | None = None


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


class ChatTurnData(BaseModel):
    id: UUID
    conversation_id: UUID
    document_id: UUID | None = None
    query: str
    answer: str
    sources: list[SourceCitation] = []
    created_at: datetime


class ConversationSummary(BaseModel):
    conversation_id: UUID
    title: str
    document_id: UUID | None = None
    filename: str | None = None
    updated_at: datetime


class ConversationListResponse(BaseModel):
    success: bool
    message: str
    data: list[ConversationSummary]


class ConversationMessagesData(BaseModel):
    conversation_id: UUID
    document_id: UUID | None = None
    messages: list[ChatTurnData] = []


class ConversationMessagesResponse(BaseModel):
    success: bool
    message: str
    data: ConversationMessagesData


class ConversationDeleteResponse(BaseModel):
    success: bool
    message: str
