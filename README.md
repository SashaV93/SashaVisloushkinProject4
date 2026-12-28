# Sasha Chat

An AI chat website. The user has an ongoing conversation with the chat, which remembers the context, and every conversation is saved in a database.
Previous conversations appear in a side list, where they can be opened and continued.
Project 4, Full Stack Web Developer course, John Bryce.

**GitHub repository:** https://github.com/SashaV93/SashaVisloushkinProject4

**Developer:** Sasha Visloushkin

## Technologies

- **Database:** MySQL 8.4
- **Backend:** Python, FastAPI, OpenAI API
- **Frontend:** React, TypeScript, Vite
- **Docker:** a container for each of the three parts

## Run with Docker

1. Start Docker Desktop.
2. In the `Backend` folder, copy `.env.example` to `.env` and fill in `AI_API_KEY`.
   The default provider is OpenAI. To use Gemini, set `AI_PROVIDER=gemini` and use a Gemini key.
3. In the project folder run:

   ```
   docker compose up -d --build
   ```

4. Open http://localhost:8080

The database is created automatically on the first run. To stop, run `docker compose down`.
To also delete the saved conversations, run `docker compose down -v`.
After changing `.env`, run `docker compose up -d` again.

## Folders

| Folder | Content |
|---|---|
| `Database` | `chat.sql`, an export of the database |
| `Backend` | REST API, `requirements.txt` and the Postman collection |
| `Frontend` | React application |

## Database

- `conversations`: one row for each conversation, with a unique id (UUID).
- `messages`: the messages of all conversations. `conversationId` tells which conversation a message belongs to,
  and `role` tells who wrote it: `user` or `assistant` (the AI chat).

## REST API

| Method | Path | Description |
|---|---|---|
| POST | `/api/conversations` | Starts a conversation with its first message |
| POST | `/api/conversations/{conversationId}/messages` | Continues a conversation |
| GET | `/api/conversations` | Returns all the conversations, the most recently active first |
| GET | `/api/conversations/{conversationId}/messages` | Returns the messages of a conversation |
| GET | `/api/health` | Checks that the server is running |

Both POST requests get `{ "content": "text" }` and return `{ "conversationId": "...", "answer": "..." }`.
The site has no user accounts, so the history shows all the saved conversations.
Interactive documentation: http://localhost:8000/docs

A question and its answer are saved together, only after the AI answered. Up to 40 previous messages are sent to the AI as context.

## Development without Docker for the code

Requires Python 3.12 and Node.js 24 or later. Fill in `Backend/.env` as above, then:

```
docker compose up -d database
cd Backend
python -m venv env
env\Scripts\activate
pip install -r requirements.txt
uvicorn main:app --reload
```

And in a second terminal:

```
cd Frontend
npm install
npm run dev
```

Open http://localhost:5173
