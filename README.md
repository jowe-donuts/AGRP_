# Ay, Gamit Ko 'To!

Campus lost-and-found application. Students report lost or found items, browse and search listings, and submit claims for items they believe are theirs. Staff and admins verify claims and manage the feed.

## Architecture

```
┌─────────────┐       ┌──────────────────┐       ┌──────────────────┐
│  React SPA   │──────▶│   FastAPI  :8000  │─────▶│  SQLite  agp.db  │
│  Vite :5173  │       │  /api/*          │       │                  │
└─────────────┘       └──────────────────┘       └──────────────────┘
                        │
                        ▼
               ┌──────────────────┐
               │  CLIP (local)    │
               │  item embedding  │
               └──────────────────┘
```

- **Frontend** — React 18 + Vite. Talks to the API via `src/services/api.js`.
- **Backend** — FastAPI + SQLModel. Synchronous item creation (embedding + matching sweep run inline per request).
- **Database** — SQLite (single file `agp.db` in repo root). Alembic owns schema; the app also calls `create_all` at startup as a fallback.
- **Matching** — Local CLIP (torch) generates 512-dim embeddings per item. A sweep computes cosine similarity against opposite-type items and writes a `Match` row for the best candidate.

## Roles

| Role    | What they can do |
|---------|-----------------|
| `student` | Create items, boost, claim, view own claims |
| `staff`   | All student features + approve/reject claims |
| `admin`   | All staff features + admin item/user listing |

All new accounts register as `student`. Role promotion is server-side only.

## Repository layout

```
app/
  main.py              FastAPI entry point, CORS, /health, /
  api/
    auth.py            register, login, /me
    items.py           lost/found CRUD, search, boost, delete
    claims.py          submit, list, approve, reject, return
    admin.py           admin-only item/user listing
  core/
    config.py          Settings (env-driven)
    security.py        JWT + password hashing
    dependencies.py    get_current_user, require_role
    logging.py         loguru config
  db/
    models.py          User, Item, Claim, Match, enums
    session.py         engine + get_session
  services/
    ai_matcher.py      CLIP encode + cosine similarity
  workers/
    tasks.py           generate_item_embedding, run_matching_sweep
    celery_app.py      Celery app (unused in local mode)
alembic/               schema migrations
src/                   React app
tests/                 pytest suite
```

## Quick start (Windows)

### 1. Backend

```powershell
py -3 -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Create `.env` in the repo root:

```dotenv
SECRET_KEY=change-me
JWT_SECRET_KEY=change-me
DATABASE_URL=sqlite:///./agp.db
CORS_ORIGINS=http://localhost:5173,http://localhost:8000
CELERY_BROKER_URL=memory://
CELERY_RESULT_BACKEND=cache+memory://
```

Run:

```powershell
.\start_backend.bat
```

Or manually:

```powershell
alembic upgrade head
uvicorn app.main:app --host 0.0.0.0 --port 8000
```

### 2. Frontend

```powershell
npm install
npm run dev
```

Open `http://localhost:5173`. The API base URL defaults to `http://localhost:8000`.

### 3. Verify

```
GET http://localhost:8000/health  →  {"status":"ok"}
GET http://localhost:8000/docs    →  Swagger UI
```

## API surface

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| POST | `/api/auth/register` | — | Create student account, returns JWT |
| POST | `/api/auth/login` | — | OAuth2 password form → JWT |
| GET | `/api/auth/me` | user | Current user profile |
| GET | `/api/items/lost` | user | Create lost item (multipart: fields + `file` photo) |
| GET | `/api/items/found` | user | Create found item |
| GET | `/api/items/` | user | List items (filters, pagination) |
| GET | `/api/items/search?q=` | user | Text search |
| GET | `/api/items/{id}` | user | Item detail |
| DELETE | `/api/items/{id}` | owner/admin | Delete item |
| POST | `/api/items/{id}/boost` | user | Toggle boost |
| POST | `/api/items/{id}/claim` | user | Submit claim (proof photo optional) |
| PATCH | `/api/claims/{id}/approve` | staff | Approve + reject rivals |
| PATCH | `/api/claims/{id}/reject` | staff | Reject claim |
| PATCH | `/api/claims/{id}/return` | staff | Mark returned |

Full interactive docs: `http://localhost:8000/docs`

## Testing

```powershell
.\.venv\Scripts\python.exe -m pytest tests/ -q
```

23 tests cover auth, items CRUD, claims, AI search. CLIP is stubbed in `tests/conftest.py`.

## Configuration

All settings are read from `.env` at import time (`app/core/config.py`):

| Variable | Default | Notes |
|----------|---------|-------|
| `JWT_SECRET_KEY` | `change-me-in-prod` | **Change in production** |
| `DATABASE_URL` | `sqlite:///./agp.db` | |
| `CORS_ORIGINS` | dev origins | Restrict in prod |
| `MAX_UPLOAD_SIZE` | 10 MB | Frontend enforces 5 MB |
| `JWT_EXPIRES_HOURS` | 24 | |
| `CELERY_BROKER_URL` | `memory://` | In-process; no Redis needed |

## Deployment notes

- SQLite is fine for a single-campus pilot (< 10k items, one process).
- CLIP runs on CPU (~2 s per embedding). No GPU required but slows item creation.
- For multi-process scaling: switch to Postgres, use Redis for Celery, and mount shared storage for uploads.
