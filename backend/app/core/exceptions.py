import logging
from http import HTTPStatus

from fastapi import Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException as StarletteHTTPException

from app.schemas.error import ErrorResponse

logger = logging.getLogger(__name__)


def http_handler(request: Request, exc: StarletteHTTPException) -> JSONResponse:
    if exc.status_code >= 500:
        logger.error(
            "HTTP %s on %s %s",
            exc.status_code,
            request.method,
            request.url.path,
            exc_info=exc,
        )
    else:
        logger.warning(
            "HTTP %s on %s %s: %s",
            exc.status_code,
            request.method,
            request.url.path,
            exc.detail,
        )

    error = ErrorResponse(
        success=False,
        message=str(exc.detail),
        status_code=exc.status_code,
        error_code=HTTPStatus(exc.status_code).name,
    )

    return JSONResponse(
        status_code=exc.status_code,
        content=error.model_dump(),
    )


def validation_handler(
    request: Request, exc: RequestValidationError
) -> JSONResponse:
    err = exc.errors()[0]
    field = err["loc"][-1] if err["loc"] else "request"
    error = ErrorResponse(
        success=False,
        message=f"{field}: {err['msg']}",
        status_code=422,
        error_code="VALIDATION_ERROR",
    )

    return JSONResponse(
        status_code=422,
        content=error.model_dump(),
    )


def global_handler(request: Request, exc: Exception) -> JSONResponse:
    logger.error(
        "Unhandled error on %s %s",
        request.method,
        request.url.path,
        exc_info=exc,
    )

    error = ErrorResponse(
        success=False,
        message="Internal server error.",
        status_code=500,
        error_code="INTERNAL_SERVER_ERROR",
    )

    return JSONResponse(
        status_code=500,
        content=error.model_dump(),
    )