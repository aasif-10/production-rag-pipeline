from datetime import datetime, timedelta, timezone

import jwt

from app.core.settings import get_settings


def create_session_token(user_id: str) -> str:
    """Create a signed JWT session token containing the user ID."""
    settings = get_settings()
    payload = {
        "sub": user_id,
        "exp": datetime.now(timezone.utc) + timedelta(seconds=3600),
    }
    return jwt.encode(payload, settings.session_secret_key, algorithm="HS256")


def verify_session_token(token: str) -> str | None:
    """Verify a JWT session token and return the user ID if valid."""
    try:
        payload = jwt.decode(
            token,
            get_settings().session_secret_key,
            algorithms=["HS256"],
        )
        return payload.get("sub")
    except jwt.PyJWTError:
        return None
