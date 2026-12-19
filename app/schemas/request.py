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
    user_id: str
    conversation_id: UUID | None = None
