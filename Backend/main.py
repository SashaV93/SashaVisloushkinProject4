import logging
from typing import Annotated, Literal
from uuid import UUID

import mysql.connector
from fastapi import FastAPI, HTTPException, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from pydantic import BaseModel, StringConstraints

import database
from ai import get_answer

# How many previous messages are sent to the AI. An even number, so that the first one is always a user message.
MAX_HISTORY = 40

NOT_FOUND = "The conversation was not found. Please start a new chat"

logger = logging.getLogger("uvicorn.error")
app = FastAPI(title="Sasha Chat API")


class NewMessage(BaseModel):
    content: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=8000)]


class ChatAnswer(BaseModel):
    conversationId: str
    answer: str


class Conversation(BaseModel):
    conversationId: str
    title: str


class Message(BaseModel):
    role: Literal["user", "assistant"]
    content: str


@app.get("/api/health")
def health():
    return {"status": "ok"}


@app.get("/api/conversations")
def get_conversations() -> list[Conversation]:
    """Returns all the saved conversations, the most recently active first."""
    return database.get_conversations()


@app.get("/api/conversations/{conversation_id}/messages")
def get_messages(conversation_id: UUID) -> list[Message]:
    """Returns all the messages of a conversation, oldest first."""
    messages = database.get_messages(str(conversation_id))
    if not messages:
        raise HTTPException(404, NOT_FOUND)
    return messages


@app.post("/api/conversations", status_code=201)
def start_conversation(message: NewMessage) -> ChatAnswer:
    """Starts a new conversation with its first message."""
    answer = get_answer([], message.content)
    conversation_id = database.create_conversation(message.content, answer)
    return ChatAnswer(conversationId=conversation_id, answer=answer)


@app.post("/api/conversations/{conversation_id}/messages", status_code=201)
def continue_conversation(conversation_id: UUID, message: NewMessage) -> ChatAnswer:
    """Adds a message to an existing conversation. The answer takes the previous messages into account."""
    conversation = str(conversation_id)
    if not database.conversation_exists(conversation):
        raise HTTPException(404, NOT_FOUND)
    history = database.get_last_messages(conversation, MAX_HISTORY)
    answer = get_answer(history, message.content)
    database.add_messages(conversation, message.content, answer)
    return ChatAnswer(conversationId=conversation, answer=answer)


# All errors are returned as {"detail": "text"}, so that the site can show them as they are

@app.exception_handler(RequestValidationError)
def handle_validation_error(request: Request, err: RequestValidationError):
    first = err.errors()[0]
    return JSONResponse({"detail": f"{first['loc'][-1]}: {first['msg']}"}, status_code=400)


@app.exception_handler(mysql.connector.Error)
def handle_database_error(request: Request, err: mysql.connector.Error):
    logger.error("Database error: %s", err)
    return JSONResponse({"detail": "The database is not available right now. Please try again later"}, status_code=503)
