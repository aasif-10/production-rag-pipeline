import logging
from contextlib import contextmanager
from pathlib import Path

from psycopg.rows import dict_row
from psycopg_pool import ConnectionPool

from app.core.settings import get_settings

logger = logging.getLogger(__name__)
_pool: ConnectionPool | None = None


def init_pool() -> ConnectionPool:
    """Create (or return) the shared PostgreSQL connection pool."""
    global _pool
    if _pool is None:
        settings = get_settings()
        if not settings.database_url:
            raise RuntimeError("DATABASE_URL is missing from .env")

        _pool = ConnectionPool(
            conninfo=settings.database_url,
            min_size=1,
            max_size=5,
            timeout=10.0,
            max_idle=300,
            max_lifetime=1800,
            kwargs={"row_factory": dict_row, "connect_timeout": 10},
            open=True,
        )
    return _pool


def close_pool() -> None:
    """Close all pooled database connections on shutdown."""
    global _pool
    if _pool is not None:
        _pool.close()
        _pool = None
        logger.info("Database connection pool closed")


@contextmanager
def connection():
    """Borrow a pooled PostgreSQL connection and return it on exit."""
    with init_pool().connection() as conn:
        yield conn


def initialize_database() -> None:
    """Run schema.sql statements to ensure required database tables exist."""
    schema_path = Path(__file__).parent / "schema.sql"
    schema = schema_path.read_text(encoding="utf-8")

    with connection() as conn:
        conn.execute(schema)

    logger.info("Database schema initialized successfully")
