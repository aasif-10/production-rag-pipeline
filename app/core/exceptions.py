import logging
from http import HTTPStatus

from fastapi import Request, status
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.schemas.error import ErrorResponse

log = logging.getLogger(__name__)


def _error_response(status_code: int, message: str, error_code: str) -> JSONResponse:
    error = ErrorResponse(
        success=False,
        message=message,
        status_code=status_code,
        error_code=error_code,
    )
    return JSONResponse(status_code=status_code, content=error.model_dump())


def http_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    return _error_response(
        status_code=exc.status_code,
        message=str(exc.detail),
        error_code=HTTPStatus(exc.status_code).name,
    )


def validation_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    errors = exc.errors()
    if errors:
        first_error = errors[0]
        field = ".".join(str(part) for part in first_error["loc"])
        message = f"{field}: {first_error['msg']}"
    else:
        message = "Validation error."

    return _error_response(
        status_code=status.HTTP_422_UNPROCESSABLE_CONTENT,
        message=message,
        error_code="VALIDATION_ERROR",
    )


def global_handler(request: Request, exc: Exception) -> JSONResponse:
    log.exception("Unhandled error on %s %s", request.method, request.url.path)
    return _error_response(
        status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
        message="Internal server error.",
        error_code="INTERNAL_SERVER_ERROR",
    )
