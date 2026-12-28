import logging

from fastapi import HTTPException
from openai import APIError, APIStatusError, OpenAI

from config import AI_API_KEY, AI_BASE_URL, AI_MODEL

logger = logging.getLogger("uvicorn.error")

SYSTEM_MESSAGE = {
    "role": "system",
    "content": "You are a helpful and friendly chat assistant. Answer in the language of the user, in Markdown when it helps.",
}


def get_answer(history: list[dict], question: str) -> str:
    """Sends the conversation so far with the new question, so that the AI keeps the context."""
    if not AI_API_KEY:
        raise HTTPException(503, "The AI service is not set up yet. Add AI_API_KEY to Backend/.env and restart")
    client = OpenAI(api_key=AI_API_KEY, base_url=AI_BASE_URL, timeout=60, max_retries=1)
    try:
        completion = client.chat.completions.create(
            model=AI_MODEL,
            messages=[SYSTEM_MESSAGE, *history, {"role": "user", "content": question}],
        )
    except APIError as err:
        status = err.status_code if isinstance(err, APIStatusError) else None
        logger.error("AI request failed: %s %s", status, err.message)
        if status in (401, 403):
            raise HTTPException(502, "The AI service rejected the API key")
        if status == 429:
            raise HTTPException(503, "The AI service is busy or out of quota. Please try again later")
        raise HTTPException(502, "The AI service is not available right now. Please try again later")
    answer = completion.choices[0].message.content if completion.choices else None
    if not answer:
        raise HTTPException(502, "The AI service returned an empty answer. Please try again")
    return answer
