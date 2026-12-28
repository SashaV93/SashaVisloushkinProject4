from contextlib import contextmanager
from uuid import uuid4

import mysql.connector

from config import DB_CONFIG


@contextmanager
def open_cursor():
    """Commits when the block succeeds. On an error, closing the connection rolls everything back."""
    connection = mysql.connector.connect(**DB_CONFIG)
    try:
        cursor = connection.cursor(dictionary=True)
        yield cursor
        connection.commit()
    finally:
        connection.close()


def conversation_exists(conversation_id: str) -> bool:
    with open_cursor() as cursor:
        cursor.execute("SELECT 1 FROM conversations WHERE conversationId = %s", (conversation_id,))
        return cursor.fetchone() is not None


def get_conversations() -> list[dict]:
    """Returns all the conversations, the most recently active first. The title is the start of the first message."""
    with open_cursor() as cursor:
        cursor.execute(
            """
            SELECT first.conversationId, LEFT(first.content, 80) AS title
            FROM (
                SELECT MIN(messageId) AS firstId, MAX(messageId) AS lastId
                FROM messages
                GROUP BY conversationId
            ) AS ids
            JOIN messages AS first ON first.messageId = ids.firstId
            ORDER BY ids.lastId DESC
            """
        )
        return cursor.fetchall()


def get_messages(conversation_id: str) -> list[dict]:
    """Returns all the messages of the conversation, oldest first."""
    with open_cursor() as cursor:
        cursor.execute(
            "SELECT role, content FROM messages WHERE conversationId = %s ORDER BY messageId", (conversation_id,)
        )
        return cursor.fetchall()


def get_last_messages(conversation_id: str, limit: int) -> list[dict]:
    """Returns the last messages of the conversation, oldest first."""
    with open_cursor() as cursor:
        cursor.execute(
            "SELECT role, content FROM messages WHERE conversationId = %s ORDER BY messageId DESC LIMIT %s",
            (conversation_id, limit),
        )
        return cursor.fetchall()[::-1]


def create_conversation(question: str, answer: str) -> str:
    conversation_id = str(uuid4())
    with open_cursor() as cursor:
        cursor.execute("INSERT INTO conversations (conversationId) VALUES (%s)", (conversation_id,))
        insert_messages(cursor, conversation_id, question, answer)
    return conversation_id


def add_messages(conversation_id: str, question: str, answer: str) -> None:
    with open_cursor() as cursor:
        insert_messages(cursor, conversation_id, question, answer)


def insert_messages(cursor, conversation_id: str, question: str, answer: str) -> None:
    sql = "INSERT INTO messages (conversationId, role, content) VALUES (%s, %s, %s)"
    cursor.execute(sql, (conversation_id, "user", question))
    cursor.execute(sql, (conversation_id, "assistant", answer))
