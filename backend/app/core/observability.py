import logging
import rius

from app.core.settings import get_settings

log = logging.getLogger(__name__)


def initialize_observability():
    settings = get_settings()

    if settings.rius_disabled or not settings.rius_api_key:
        log.warning("Rius observability is disabled or RIUS_API_KEY is missing")
        return

    try:
        rius.init(
            api_key=settings.rius_api_key,
            service_name=settings.rius_service_name,
            disabled=settings.rius_disabled,
            capture_content=settings.rius_capture_content,
        )
        log.info("Rius observability enabled")

    except Exception as e:
        log.exception(f"Error initializing Rius: {e}")
        return


def trace(name, **kwargs):
    return rius.observe(name=name, **kwargs)
