import hmac
import logging

from fastapi import APIRouter, HTTPException, Request, Response, status

from app.core.settings import get_settings
from app.schemas.auth import LoginData, LoginRequest, LoginResponse, LogoutResponse
from app.utils.session_security import create_session_token, verify_session_token

logger = logging.getLogger(__name__)
router = APIRouter(tags=["auth"])


@router.post(
    "/api/auth/login",
    response_model=LoginResponse,
    status_code=status.HTTP_200_OK,
    summary="Log in with demo credentials",
)
def login(request: LoginRequest, response: Response) -> LoginResponse:
    """Authenticate demo user credentials and set an HTTP-only session cookie."""
    settings = get_settings()

    valid_email = hmac.compare_digest(request.email, settings.demo_email)
    valid_password = hmac.compare_digest(request.password, settings.demo_password)

    if not (valid_email and valid_password):
        logger.warning("Failed login attempt for email=%s", request.email)
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid email or password.",
        )

    token = create_session_token(settings.demo_user_id)
    logger.info("User logged in user_id=%s", settings.demo_user_id)
    response.set_cookie(
        key="token",
        value=token,
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
        max_age=settings.session_max_age,
    )

    return LoginResponse(
        success=True,
        message="Login successful.",
        data=LoginData(
            user_id=settings.demo_user_id,
            email=settings.demo_email,
        ),
    )


@router.post(
    "/api/auth/logout",
    response_model=LogoutResponse,
    status_code=status.HTTP_200_OK,
    summary="Log out demo user",
)
def logout(request: Request, response: Response) -> LogoutResponse:
    """Verify the active session cookie and clear it."""
    settings = get_settings()

    raw_token = request.cookies.get("token")
    user_id = verify_session_token(raw_token) if raw_token else None
    if not user_id or user_id != settings.demo_user_id:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Invalid or expired session token.",
        )

    response.delete_cookie(
        key="token",
        httponly=True,
        samesite=settings.cookie_samesite,
        secure=settings.cookie_secure,
    )
    logger.info("User logged out user_id=%s", user_id)

    return LogoutResponse(
        success=True,
        message="Logout successful.",
    )
