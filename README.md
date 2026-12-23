# Quarry — Production RAG Pipeline

**Quarry** is a full-stack Retrieval-Augmented Generation (RAG) web application for uploading PDF and DOCX documents, indexing them with hybrid dense + sparse search, reranking retrieved passages, caching semantically similar queries, and answering questions with page-level source citations.

---

## Architecture

### System Overview

```mermaid
flowchart LR
    User["Browser User"] --> Vercel["Frontend SPA\nReact 19 + Vite (Vercel)"]
    Vercel -->|"/api/* & /health rewrite proxy"| API["FastAPI Backend\nUvicorn (Render)"]

    subgraph Auth_And_State["Auth & Persistence"]
        API --> Auth["JWT Auth Middleware\n(HTTP-only Cookie)"]
        API --> PG[("Neon PostgreSQL\ndocuments / conversations / chat_messages")]
        API --> Supa[("Supabase Storage\nRaw PDF & DOCX")]
        API --> Redis[("Redis Cloud (RediSearch)\nSemantic Cache")]
    end

    subgraph Retrieval_And_LLM["AI & Retrieval Pipeline"]
        API --> Embed["Pinecone Inference\nmultilingual-e5-large (1024-dim)"]
        API --> BM25["BM25 Sparse Encoder\n(pinecone-text)"]
        Embed --> Pinecone[("Pinecone Serverless\ndotproduct Hybrid Index")]
        BM25 --> Pinecone
        Pinecone --> Rerank["Cohere Rerank v5.0 Fast\n(5 -> 3 chunks)"]
        Rerank --> Groq["Groq Chat LLM\n(openai/gpt-oss-120b)"]
    end

    API -.->|"OpenTelemetry spans"| Rius["Glassflow Rius\nObservability"]
```

### Document Ingestion & Query Flow

```mermaid
sequenceDiagram
    actor U as User
    participant FE as React UI
    participant API as FastAPI
    participant Supa as Supabase Storage
    participant PG as Neon Postgres
    participant PC as Pinecone (Hybrid + Inference)
    participant Redis as Redis Semantic Cache
    participant Cohere as Cohere Rerank
    participant Groq as Groq LLM

    Note over U,PC: 1. Document Upload & Indexing (POST /api/upload)
    U->>FE: Upload PDF / DOCX
    FE->>API: POST /api/upload
    API->>API: Validate size (<=10 MB), magic bytes, extractable text
    API->>PG: Insert document (status='processing')
    API->>Supa: Store raw file under user_id/doc_id.ext
    API->>API: Parse pages & chunk (500 chars / 100 overlap)
    API->>PC: Embed chunks (Pinecone Inference) + BM25 sparse upsert
    API->>PG: Update document (status='ready', chunk_count)
    API-->>FE: Document ready

    Note over U,Groq: 2. Question Answering (POST /api/ask)
    U->>FE: Ask question
    FE->>API: POST /api/ask (user_query, document_id, conversation_id?)
    API->>PG: Verify ownership & load recent chat_history
    API->>Redis: Semantic lookup (scope: rag-v1|user_id|document_id)
    alt Cache hit
        Redis-->>API: Cached answer + sources
    else Cache miss
        API->>PC: Hybrid retrieve (top_k=5, alpha=0.7, filter=document_id)
        API->>Cohere: Rerank 5 -> top 3 chunks (rerank-v5.0-fast)
        API->>Groq: Generate grounded answer with chat_history
        API->>Redis: Store answer & sources (ttl=3600s, threshold=0.10)
    end
    API->>PG: Save conversation & chat_messages turn
    API-->>FE: Answer + cited page snippets
```

---

## Features

- **1-Document-per-Chat Workspace:** Upload a PDF or DOCX directly from the chat composer pill, inspect page-level source citations, and manage multiple conversations from the sidebar.
- **Upload Validation & Lifecycle:** Enforces a 10 MB cap, magic-byte/archive checks, encryption checks, non-empty text verification, and full cleanup (`DELETE /api/documents/{document_id}` removes Pinecone vectors by metadata filter, deletes the Supabase object, and retires the Postgres record).
- **Hybrid Search + Reranking:** Combines dense semantic vectors (`multilingual-e5-large`, weight `0.7`) with BM25 sparse vectors (`0.3`), then reranks the top 5 candidates down to 3 with Cohere `rerank-v5.0-fast`.
- **Semantic Response Cache:** Stores and matches closely phrased questions per user and document in Redis Cloud (`RedisSemanticCache`, cosine distance threshold `0.10`, 1-hour TTL) while still persisting every turn to Postgres.
- **Multi-Turn Memory & Isolation:** Loads prior conversation turns into `MessagesPlaceholder` and isolates all vectors, files, cache keys, and SQL queries by `user_id`.
- **Observability:** Structured backend logging plus `@trace` spans exported via `glassflow-rius`.

---

## Tech Stack

| Layer | Technologies |
| :--- | :--- |
| **Frontend** | React 19, TypeScript 5.8, Vite 6, Tailwind CSS v4, Motion, Lucide React, `react-markdown`, `remark-gfm` |
| **Backend API** | Python 3.13, FastAPI, Uvicorn, Pydantic / `pydantic-settings`, PyJWT |
| **RAG & AI** | LangChain (`langchain-core`, `langchain-community`, `langchain-groq`, `langchain-text-splitters`, `langchain-redis`), Groq (`openai/gpt-oss-120b`), Pinecone Inference (`multilingual-e5-large`), `pinecone-text` (`BM25Encoder`), Cohere (`rerank-v5.0-fast`) |
| **Parsing** | `pypdf`, `python-docx` |
| **Databases & Storage** | Neon PostgreSQL (`psycopg[binary]`), Pinecone Serverless (`pinecone>=8.0.0,<9.0.0`), Supabase Storage (`supabase`), Redis Cloud with Search & Query (`RediSearch`) |
| **Observability** | Python `logging`, `glassflow-rius` |
| **Hosting** | Vercel (Frontend + `/api/*` rewrite proxy), Render (Backend) |

---

## Project Structure

```text
.
├── backend/
│   ├── .env.example
│   ├── requirements.txt
│   └── app/
│       ├── main.py                     # FastAPI app, lifespan, CORS, middleware & exception handlers
│       ├── api/routes/
│       │   ├── auth.py                 # POST /api/auth/login, /api/auth/logout
│       │   ├── chat.py                 # POST /api/ask, conversations list/messages/delete
│       │   ├── documents.py            # POST /api/upload, GET /api/documents, DELETE /api/documents/{id}
│       │   └── health.py               # GET /health
│       ├── clients/                    # Cached clients: embedding, llm, pinecone, reranker, supabase
│       ├── core/                       # settings.py, logging.py, observability.py, exceptions.py
│       ├── db/                         # schema.sql, connection.py, document_repo.py, chat_repo.py
│       ├── middleware/                 # JWT session cookie verification (auth_middleware.py)
│       ├── rag/                        # parser.py, chunker.py, hybrid_retriever.py, reranker.py, pipeline.py
│       ├── schemas/                    # Pydantic request/response models
│       ├── services/                   # ingestion.py, semantic_cache.py
│       └── utils/                      # document_validation.py, session_security.py
└── frontend/
    ├── vercel.json                     # Production rewrites (/api/* -> Render backend)
    ├── vite.config.ts                  # Dev proxy (/api & /health -> localhost:8000)
    └── src/
        ├── api/                        # Typed fetch wrappers (client.ts, auth.ts, documents.ts, chat.ts)
        ├── components/                 # DocumentSidebar, ChatMessage, CitationCard, MarkdownContent, TopBar, etc.
        ├── hooks/                      # useAuth, useTheme
        ├── pages/                      # LoginPage, WorkspacePage
        └── types/api.ts
```

---

## API Endpoints

| Method | Path | Auth | Description |
| :--- | :--- | :--- | :--- |
| `GET` | `/health` | Public | Service liveness check (`{"status": "ok"}`) |
| `POST` | `/api/auth/login` | Public | Validate demo credentials and set HTTP-only JWT `token` cookie |
| `POST` | `/api/auth/logout` | Public | Clear the `token` cookie unconditionally |
| `POST` | `/api/upload` | Cookie | Validate, store in Supabase, parse, chunk, and index a PDF/DOCX |
| `GET` | `/api/documents` | Cookie | List `ready` documents for the authenticated user |
| `DELETE` | `/api/documents/{document_id}` | Cookie | Delete Pinecone vectors, remove Supabase file, and retire DB record |
| `POST` | `/api/ask` | Cookie | Answer a question using semantic cache + hybrid RAG + Cohere reranking |
| `GET` | `/api/conversations` | Cookie | List user conversations ordered by recent activity |
| `GET` | `/api/conversations/{conversation_id}/messages` | Cookie | Return chronological chat turns for a conversation |
| `DELETE` | `/api/conversations/{conversation_id}` | Cookie | Delete a conversation and cascade-delete its messages |

---

## Setup & Run Instructions

### Prerequisites

- **Python 3.13** and **Node.js 18+**
- Accounts / keys for:
  - **PostgreSQL** (e.g., Neon)
  - **Supabase** Storage bucket
  - **Pinecone** serverless index (`dimension=1024`, `metric=dotproduct`)
  - **Groq** API key
  - **Cohere** API key
  - **Redis** instance with **Search and Query (`RediSearch`)** enabled (e.g., Redis Cloud free tier)
  - **Glassflow Rius** API key *(optional — set `RIUS_DISABLED=true` to disable)*

### 1. Backend Setup

Create and activate a virtual environment from the repository root, then install dependencies:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r backend/requirements.txt
```

Create `backend/.env.development` from `backend/.env.example`:

```powershell
Copy-Item backend/.env.example backend/.env.development
```

Fill in the required variables in `backend/.env.development`:

| Variable | Example / Notes |
| :--- | :--- |
| `ENVIRONMENT` | `development` (loads `.env.development`) or `production` |
| `CORS_ORIGINS` | JSON array, e.g. `["http://localhost:5173","http://localhost:3000"]` |
| `PINECONE_API_KEY` | Pinecone API key (used for both vector index and Pinecone Inference) |
| `PINECONE_INDEX_HOST` | Host URL of your `1024`-dim `dotproduct` Pinecone index |
| `PINECONE_READY_TIMEOUT` | `180` |
| `GROQ_API_KEY` | Groq API key |
| `GROQ_MODEL` | `openai/gpt-oss-120b` |
| `EMBEDDING_MODEL` | `multilingual-e5-large` |
| `COHERE_API_KEY` | Cohere API key (`rerank-v5.0-fast`) |
| `SUPABASE_PROJECT_URL` | Supabase project URL |
| `SUPABASE_API_KEY` | Supabase service/secret key |
| `SUPABASE_BUCKET_NAME` | Storage bucket name |
| `DATABASE_URL` | PostgreSQL connection string (`?sslmode=require`) |
| `REDIS_URL` | `redis://default:<password>@<host>:<port>` (RediSearch-enabled) |
| `SESSION_SECRET_KEY` | Random secret used to sign `HS256` JWTs |
| `SESSION_MAX_AGE` | `3600` (seconds) |
| `COOKIE_SECURE` | `false` locally (`true` in production HTTPS) |
| `COOKIE_SAMESITE` | `lax` |
| `DEMO_EMAIL` / `DEMO_PASSWORD` / `DEMO_USER_ID` | Demo login credentials and user namespace ID |
| `RIUS_API_KEY` / `RIUS_SERVICE_NAME` / `RIUS_DISABLED` / `RIUS_CAPTURE_CONTENT` | Rius tracing configuration |

Run the backend server from `backend/` (tables in `schema.sql` initialize automatically on startup):

```powershell
cd backend
uvicorn app.main:app --reload --host 0.0.0.0 --port 8000
```

### 2. Frontend Setup

```powershell
cd frontend
npm install
npm run dev
```

Open `http://localhost:5173`. Vite proxies `/api/*` and `/health` to `http://localhost:8000` (configured in `frontend/vite.config.ts`).

---

## Deployment (Render + Vercel)

- **Backend (Render Web Service):**
  - **Root Directory:** `backend`
  - **Build Command:**
    ```bash
    pip install -r requirements.txt && python -c "import nltk, os, sys; d = os.path.join(sys.prefix, 'nltk_data'); nltk.download('punkt_tab', download_dir=d); nltk.download('stopwords', download_dir=d)"
    ```
  - **Start Command:**
    ```bash
    uvicorn app.main:app --host 0.0.0.0 --port $PORT
    ```
  - **Health Check Path:** `/health`
  - Set `PYTHON_VERSION=3.13.7`, `ENVIRONMENT=production`, `COOKIE_SECURE=true`, `COOKIE_SAMESITE=lax`, `CORS_ORIGINS=["https://your-app.vercel.app"]`, and all API/DB secrets in Render Environment Variables.
- **Frontend (Vercel):**
  - **Root Directory:** `frontend`
  - **Framework Preset:** `Vite` (`npm run build`, output `dist`)
  - `frontend/vercel.json` rewrites `/api/:path*` and `/health` to the Render backend URL so auth cookies stay first-party.

---

## Key Design Decisions

1. **Hosted Inference + Lightweight BM25 for 512 MB RAM Hosting:**
   Running `intfloat/multilingual-e5-large` locally via PyTorch (~2.24 GB weights) and loading `BM25Encoder.default()`'s full MS MARCO frequency dictionary caused out-of-memory crashes on 512 MB containers. Switching dense embeddings to **Pinecone Inference** (`multilingual-e5-large`, batched at 96 inputs) and configuring `BM25Encoder` with lightweight fixed defaults (`avgdl=75.0`, `n_docs=100`, empty `doc_freq`) preserves the `1024`-dim hybrid index while cutting server memory to fit comfortably within 512 MB.

2. **Two-Stage Retrieval (`Hybrid 5 -> Cohere Rerank 3`):**
   Initial retrieval blends semantic similarity (`alpha=0.7`) with exact-term BM25 (`0.3`) to fetch 5 candidate chunks (`top_k=5`), then Cohere `rerank-v5.0-fast` scores and narrows them to the top 3 passages (`top_n=3`) passed to both the LLM context and UI source citations.

3. **Document-Scoped Semantic Cache:**
   `RedisSemanticCache` (`distance_threshold=0.10`, `ttl=3600`) uses `rag-v1|user_id=...|document_id=...` as its filter scope rather than `conversation_id`, allowing new chats on the same document to share cached answers while isolating users and documents. Even on cache hits, turns are saved via `save_chat_turn` so Postgres conversation history stays complete.

4. **Same-Origin Cookie Proxy (`vercel.json`):**
   Auth uses signed `HttpOnly` JWT cookies (`SameSite=lax`). Proxying `/api/*` through Vercel's rewrite rules avoids third-party cookie rejection across browsers between `.vercel.app` and `.onrender.com`.

5. **Soft-Retire Document Lifecycle:**
   `DELETE /api/documents/{document_id}` deletes chunk vectors in Pinecone (`filter={"document_id": {"$eq": str(document_id)}}` inside `namespace=user_id`), removes the raw file from Supabase Storage, and sets `status = 'retired'` in PostgreSQL instead of hard-deleting the row — preventing future retrieval while preserving filename context in existing conversations.

6. **Lazy Client Initialization:**
   External service clients (Pinecone, Pinecone Inference, Groq, Cohere, Supabase, and `RedisSemanticCache`) initialize lazily inside helper functions (cached with `@lru_cache(maxsize=1)` for shared clients) rather than at module import time, keeping startup fast and tests easy to mock.
