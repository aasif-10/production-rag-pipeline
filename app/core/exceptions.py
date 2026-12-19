from http import HTTPStatus

from fastapi import HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from app.schemas.error import ErrorResponse


def http_handler(request: Request, exc: HTTPException) -> JSONResponse:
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
    error = ErrorResponse(
        success=False,
        message=f"{err['loc'][-1]}: {err['msg']}",
        status_code=422,
        error_code="VALIDATION_ERROR",
    )

    return JSONResponse(
        status_code=422,
        content=error.model_dump(),
    )


def global_handler(request: Request, exc: Exception) -> JSONResponse:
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
