import logging
from contextlib import contextmanager
from pathlib import Path

import psycopg
from psycopg.rows import dict_row

from app.core.settings import get_settings

logger = logging.getLogger(__name__)


@contextmanager
def connection():
    settings = get_settings()
    url = settings.database_url

    if not url:
        raise RuntimeError("DATABASE_URL is missing from .env")

    with psycopg.connect(url, row_factory=dict_row, connect_timeout=10) as conn:
        yield conn


def initialize_database():
    schema_path = Path(__file__).parent / "schema.sql"
    schema = schema_path.read_text(encoding="utf-8")

    with connection() as conn:
        conn.execute(schema)

    logger.info("Database schema initialized successfully")
