import logging

from fastapi import Request
from fastapi.responses import JSONResponse

from app.core.settings import get_settings
from app.schemas.error import ErrorResponse
from app.utils.session_security import verify_session_token

logger = logging.getLogger(__name__)

PUBLIC_PATHS = {
    "/health",
    "/api/auth/login",
    "/api/auth/logout",
    "/docs",
    "/openapi.json",
    "/redoc",
}


async def auth_middleware(request: Request, call_next):
    """Verify the JWT session cookie on protected routes and attach user_id."""
    if request.method == "OPTIONS" or request.url.path in PUBLIC_PATHS:
        return await call_next(request)

    settings = get_settings()
    raw_token = request.cookies.get("token")
    user_id = verify_session_token(raw_token) if raw_token else None

    if not user_id or user_id != settings.demo_user_id:
        logger.warning(
            "Unauthorized request on %s %s",
            request.method,
            request.url.path,
        )
        error = ErrorResponse(
            success=False,
            message="Invalid or expired session token.",
            status_code=401,
            error_code="UNAUTHORIZED",
        )
        return JSONResponse(status_code=401, content=error.model_dump())

    request.state.user_id = user_id
    return await call_next(request)
