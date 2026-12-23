from uuid import UUID

from psycopg.types.json import Jsonb

from app.db.connection import connection


def fetch_document_chat_context(
    document_id: UUID,
    user_id: str,
    conversation_id: UUID | None,
    limit: int = 10,
) -> tuple[str, list[tuple[str, str]]]:
    """Verify document/conversation ownership and load recent conversation turns."""
    with connection() as conn:
        doc = conn.execute(
            """
            SELECT id FROM documents
            WHERE id = %s AND user_id = %s AND status = 'ready'
            """,
            (document_id, user_id),
        ).fetchone()

        if not doc:
            return "document_not_found", []

        if conversation_id is None:
            return "ok", []

        convo = conn.execute(
            """
            SELECT id FROM conversations
            WHERE id = %s AND user_id = %s
            """,
            (conversation_id, user_id),
        ).fetchone()

        if not convo:
            return "conversation_not_found", []

        rows = conn.execute(
            """
            SELECT question, answer FROM chat_messages
            WHERE user_id = %s AND conversation_id = %s
            ORDER BY created_at DESC
            LIMIT %s
            """,
            (user_id, conversation_id, limit),
        ).fetchall()

    chat_history: list[tuple[str, str]] = []
    for row in reversed(rows):
        chat_history.append(("human", row["question"]))
        chat_history.append(("ai", row["answer"]))

    return "ok", chat_history


def save_chat_turn(
    user_id: str,
    conversation_id: UUID | None,
    document_id: UUID,
    question: str,
    answer: str,
    sources: list[dict],
) -> dict:
    """Create or update the conversation row, insert the Q&A turn, and return IDs and timestamp."""
    with connection() as conn:
        if conversation_id is None:
            convo = conn.execute(
                """
                INSERT INTO conversations (user_id, title, document_id)
                VALUES (%s, %s, %s)
                RETURNING id
                """,
                (user_id, question, document_id),
            ).fetchone()
            target_conversation_id = convo["id"]
        else:
            conn.execute(
                """
                UPDATE conversations
                SET document_id = %s, updated_at = now()
                WHERE id = %s AND user_id = %s
                """,
                (document_id, conversation_id, user_id),
            )
            target_conversation_id = conversation_id

        return conn.execute(
            """
            INSERT INTO chat_messages (user_id, conversation_id, document_id, question, answer, sources)
            VALUES (%s, %s, %s, %s, %s, %s)
            RETURNING id, conversation_id, created_at
            """,
            (
                user_id,
                target_conversation_id,
                document_id,
                question,
                answer,
                Jsonb(sources),
            ),
        ).fetchone()


def list_user_conversations(user_id: str) -> list[dict]:
    """Return a user's conversations ordered by most recent activity."""
    with connection() as conn:
        return conn.execute(
            """
            SELECT
                c.id AS conversation_id,
                c.title,
                c.document_id,
                d.filename,
                c.updated_at
            FROM conversations c
            LEFT JOIN documents d ON d.id = c.document_id
            WHERE c.user_id = %s
            ORDER BY c.updated_at DESC
            """,
            (user_id,),
        ).fetchall()


def list_conversation_messages(
    conversation_id: UUID,
    user_id: str,
) -> tuple[dict | None, list[dict]]:
    """Verify conversation ownership and return its chronological chat turns."""
    with connection() as conn:
        convo = conn.execute(
            """
            SELECT id, document_id FROM conversations
            WHERE id = %s AND user_id = %s
            """,
            (conversation_id, user_id),
        ).fetchone()

        if not convo:
            return None, []

        rows = conn.execute(
            """
            SELECT
                id,
                conversation_id,
                document_id,
                question AS query,
                answer,
                sources,
                created_at
            FROM chat_messages
            WHERE user_id = %s AND conversation_id = %s
            ORDER BY created_at ASC
            """,
            (user_id, conversation_id),
        ).fetchall()

    return convo, rows


def delete_user_conversation(conversation_id: UUID, user_id: str) -> bool:
    """Delete a conversation owned by the user (cascading to chat_messages)."""
    with connection() as conn:
        deleted = conn.execute(
            """
            DELETE FROM conversations
            WHERE id = %s AND user_id = %s
            RETURNING id
            """,
            (conversation_id, user_id),
        ).fetchone()
    return deleted is not None
