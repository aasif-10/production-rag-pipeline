from fastapi import APIRouter

router = APIRouter(tags=["health"])


@router.api_route("/health", methods=["GET", "HEAD"], summary="Health check")
def health_check():
    """Return service liveness status."""
    return {"status": "ok"}
