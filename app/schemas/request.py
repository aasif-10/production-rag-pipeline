from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, EmailStr, StringConstraints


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


class LoginRequest(BaseModel):
    email: EmailStr
    password: str