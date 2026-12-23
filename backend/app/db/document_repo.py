from uuid import UUID

from app.db.connection import connection


def create_document(user_id: str, filename: str, extension: str) -> dict:
    """Insert a new document row in processing state and return its ID, storage path, and timestamp."""
    with connection() as conn:
        return conn.execute(
            """
            WITH doc AS (SELECT gen_random_uuid() AS id)
            INSERT INTO documents (id, user_id, filename, storage_path, status)
            SELECT doc.id, %s, %s, %s || '/' || doc.id::text || %s, 'processing'
            FROM doc
            RETURNING id, storage_path, created_at
            """,
            (user_id, filename, user_id, extension),
        ).fetchone()


def mark_document_ready(document_id: str, chunk_count: int) -> None:
    """Mark an uploaded document as ready and store its indexed chunk count."""
    with connection() as conn:
        conn.execute(
            """
            UPDATE documents
            SET status = 'ready', chunk_count = %s, updated_at = now()
            WHERE id = %s
            """,
            (chunk_count, document_id),
        )


def mark_document_failed(document_id: str) -> None:
    """Mark an uploaded document as failed."""
    with connection() as conn:
        conn.execute(
            """
            UPDATE documents
            SET status = 'failed', updated_at = now()
            WHERE id = %s
            """,
            (document_id,),
        )


def list_user_documents(user_id: str) -> list[dict]:
    """Return all ready documents belonging to a user ordered newest first."""
    with connection() as conn:
        return conn.execute(
            """
            SELECT id AS document_id, user_id, filename, status, created_at
            FROM documents
            WHERE user_id = %s AND status = 'ready'
            ORDER BY created_at DESC
            """,
            (user_id,),
        ).fetchall()


def get_user_document(document_id: UUID, user_id: str) -> dict | None:
    """Return an active (non-retired) document row owned by the user."""
    with connection() as conn:
        return conn.execute(
            """
            SELECT id, storage_path, chunk_count, status
            FROM documents
            WHERE id = %s AND user_id = %s AND status != 'retired'
            """,
            (document_id, user_id),
        ).fetchone()


def retire_document(document_id: UUID, user_id: str) -> None:
    """Mark an uploaded document as retired."""
    with connection() as conn:
        conn.execute(
            """
            UPDATE documents
            SET status = 'retired', updated_at = now()
            WHERE id = %s AND user_id = %s
            """,
            (document_id, user_id),
        )
