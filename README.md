# RecallAI — Personal Knowledge Engine

*Your documents. One intelligent memory.*

RecallAI is a full-stack personal knowledge engine that ingests PDF, DOCX, and TXT files, extracts and chunks the text, embeds it with `all-MiniLM-L6-v2`, and stores the vectors in PostgreSQL using pgvector. Users ask grounded questions in a persistent chat interface with exact page citations, while AI summaries are generated from each document's stored chunks. The platform combines FastAPI, React, Google Gemini, and Docker-ready deployment for a searchable, private knowledge base.

## Tech Stack

| Group | Technology |
| --- | --- |
| Frontend | React, Vite, TypeScript, Tailwind CSS, General Sans, React Router, Axios, Lucide React |
| Backend | FastAPI, SQLAlchemy 2.0, Pydantic, PyJWT, pwdlib/Argon2, PyMuPDF, python-docx, psycopg2 |
| AI / RAG | Sentence Transformers (`all-MiniLM-L6-v2`), pgvector, Google Gemini API (`gemini-2.5-flash`), `google-genai` |
| Infra | Docker, PostgreSQL 16 with pgvector, Vercel, Render |

## RAG Pipeline Diagram

```text
[Upload PDF / DOCX / TXT]
            |
            v
[Extract & Clean Text]
            |
            v
[Chunk Documents] --> [Embed with all-MiniLM-L6-v2]
            |                |
            |                v
            |        [PostgreSQL + pgvector]
            |                |
[Chat Question] --> [Embed Question]
                            |
                            v
              [Cosine Similarity Search (top-k + threshold)]
                            |
                            v
                  [Gemini 2.5 Flash + chat history]
                            |
                            v
                [Grounded Answer + Page Citations]
```

## Key Features

- JWT authentication with protected routes and secure password hashing via pwdlib/Argon2.
- Document library with search, status/type filters, grid/list views, metadata, and deletion.
- Collections with create/delete endpoints and document filtering by collection.
- Drag-and-drop ingestion with file validation, upload/indexing status, and summary feedback.
- Semantic RAG chat with persisted sessions and messages, recent-conversation context, and clickable page citations.
- AI document summaries generated from stored chunks with Gemini.
- pgvector top-k retrieval with a minimum similarity threshold to reduce irrelevant results.
- Health endpoint and Docker deployment support for Render.

## Local Setup

Prerequisites: Docker with Compose, Python 3.11+, and Node 22+ (recommended).

### 1. Start PostgreSQL with pgvector

From the repository root:

```bash
docker compose up -d db
docker compose ps
```

This starts the `pgvector/pgvector:pg16` image with database `recallai`, user `recallai`, password `recallai_dev_pass`, and port `5432`. The backend creates the `vector` extension and application tables on startup.

### 2. Run the backend

```bash
cd backend
python -m venv .venv
.venv\Scripts\activate
# macOS/Linux: source .venv/bin/activate

pip install --no-cache-dir -r requirements.txt
copy .env.example .env
# macOS/Linux: cp .env.example .env
```

Edit `backend/.env` and set at least:

```env
DATABASE_URL=postgresql://recallai:recallai_dev_pass@localhost:5432/recallai
JWT_SECRET_KEY=replace-with-a-strong-random-secret
GEMINI_API_KEY=your-gemini-api-key
CORS_ORIGINS=http://localhost:5173
```

Optional values include `GEMINI_MODEL=gemini-2.5-flash`, `RAG_TOP_K=5`, `RAG_MIN_SIMILARITY=0.25`, `UPLOAD_DIR=./uploads`, `MAX_UPLOAD_SIZE_MB=20`, `EMBEDDING_MODEL_NAME=all-MiniLM-L6-v2`, `CHUNK_SIZE=800`, and `CHUNK_OVERLAP=150`.

Generate a strong JWT secret with:

```bash
python -c "import secrets; print(secrets.token_urlsafe(32))"
```

Start the API:

```bash
uvicorn app.main:app --reload
```

- Swagger UI: `http://localhost:8000/docs`
- Health check: `http://localhost:8000/api/v1/health`

`GEMINI_API_KEY` is required for chat answers and document summaries. Embeddings run locally with Sentence Transformers.

### 3. Run the frontend

```bash
cd frontend
npm install
copy .env.example .env
# macOS/Linux: cp .env.example .env
npm run dev
```

Open `http://localhost:5173`. By default, `VITE_API_BASE_URL` points to `http://localhost:8000/api/v1`. Restart the dev server after changing environment variables.

## Deployment Summary

### Frontend on Vercel

- Import the repository and set the project Root Directory to `frontend`.
- Framework preset: Vite. Build command: `npm run build`. Output directory: `dist`.
- Add the environment variable `VITE_API_BASE_URL=https://<render-service>.onrender.com/api/v1` (no trailing slash).
- `frontend/vercel.json` rewrites all client-side routes to `index.html`, so refreshing `/dashboard`, `/documents`, `/chat`, `/documents/:id`, or `/settings` works.

### Backend on Render

- Set the Root Directory to `backend` and use the Docker environment with `backend/Dockerfile`.
- The container reads `PORT` and starts `uvicorn app.main:app --host 0.0.0.0 --port $PORT`; it also exposes `8000` locally.
- Provision a managed PostgreSQL 16 database with the pgvector extension. Set `DATABASE_URL`, `JWT_SECRET_KEY`, and `GEMINI_API_KEY` as environment variables.
- Set `CORS_ORIGINS` to the live Vercel origin, for example `https://your-app.vercel.app`. Use comma-separated origins only when needed; avoid wildcards in production.
- Optionally set `GEMINI_MODEL`, `RAG_TOP_K`, `RAG_MIN_SIMILARITY`, and `MAX_UPLOAD_SIZE_MB`.
- Use `/api/v1/health` as the health check.
- If your database provider requires explicit extension creation, run `CREATE EXTENSION vector;` with a privileged connection.
- Render's filesystem is ephemeral by default. Uploaded files live in `backend/uploads` unless you attach a persistent disk/volume or move file storage to object storage.

## Security Notes

- Never commit `.env` files or API keys. Both `.env` files are gitignored, and `backend/.dockerignore` excludes `.env` from the image.
- Use platform secret managers for `JWT_SECRET_KEY` and `GEMINI_API_KEY`.
- Rotate secrets if they are exposed, and keep CORS restricted to known frontend origins.