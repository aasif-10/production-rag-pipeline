from pydantic import BaseModel

class ErrorResponse(BaseModel):
    success: bool
    message: str
    status_code: int
    error_code: str