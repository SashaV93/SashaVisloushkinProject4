import os

from dotenv import load_dotenv

load_dotenv()

# Gemini offers an OpenAI-compatible API, so the same OpenAI client serves both providers.
AI_PROVIDERS = {
    "openai": {"base_url": "https://api.openai.com/v1", "model": "gpt-6-luna"},
    "gemini": {
        "base_url": "https://generativelanguage.googleapis.com/v1beta/openai/",
        "model": "gemini-3.5-flash-lite",
    },
}

# "or" is used instead of a default value, so that empty lines in .env also get the default
provider_name = os.getenv("AI_PROVIDER") or "openai"
if provider_name not in AI_PROVIDERS:
    raise ValueError(f"AI_PROVIDER must be one of: {', '.join(AI_PROVIDERS)}")

AI_API_KEY = os.getenv("AI_API_KEY") or ""
AI_BASE_URL = os.getenv("AI_BASE_URL") or AI_PROVIDERS[provider_name]["base_url"]
AI_MODEL = os.getenv("AI_MODEL") or AI_PROVIDERS[provider_name]["model"]

DB_CONFIG = {
    "host": os.getenv("DB_HOST") or "127.0.0.1",
    "port": int(os.getenv("DB_PORT") or 3308),
    "user": os.getenv("DB_USER") or "chat_app",
    "password": os.getenv("DB_PASSWORD") or "chat_local",
    "database": os.getenv("DB_NAME") or "chat",
}
