# Project Demonstration Video
Complete walkthrough of the ProjectFlow frontend showcasing UI flows, animations, multi-tenancy behavior, and core features:

https://drive.google.com/file/d/1OEtagURsEnXx1tlo1eKRVDYbr1e_jsek/view?usp=sharing

# ProjectFlow — Multi‑Tenant Project Management (Flagship UI)

ProjectFlow is a production‑minded, organization‑scoped project management app built as a **showcase SaaS dashboard**.
It combines strict multi‑tenancy on the backend with a motion‑first UI inspired by **Linear / Notion / Vercel**.

## What you get

- **Multi‑tenant isolation end‑to‑end** via the `X-ORG-SLUG` header
- **Dashboard** with premium cards, progress, edit/delete, and fast creation
- **Project detail** kanban (drag & drop) + task comments panel
- **Command palette** (`Ctrl/⌘+K` or `/`) for navigation + actions
- **Demo data** seeding (so the app never feels empty)

## Tech stack

### Backend

- Django 4.2
- Graphene‑Django (GraphQL)
- PostgreSQL (optional) or SQLite (fallback)

### Frontend

- React 18 + TypeScript
- Vite
- Apollo Client
- TailwindCSS
- Framer Motion
- Radix UI
- Lucide Icons
- dnd‑kit (kanban drag & drop)

## Repo layout

- `backend/` Django + GraphQL
- `frontend/` React app

## Multi‑tenancy contract (non‑negotiable)

All GraphQL requests must include:

- `X-ORG-SLUG: <slug>`

Rules:

- The client never sends organization IDs.
- The server scopes all queries/mutations to the request org.

Demo org slugs:

- `acme`
- `globex`
- `org-a`
- `org-b`

## Run locally (Windows)

### Prerequisites

- Node.js 18+
- Python 3.12+

### 1) Backend (Django)

From `backend/`:

```powershell
python -m venv .venv
.\.venv\Scripts\Activate.ps1
pip install -r requirements.txt

python manage.py migrate
python manage.py seed_demo --reset --min-projects 10
python manage.py runserver 8000
```

Backend:

- `http://127.0.0.1:8000/`
- GraphQL: `http://127.0.0.1:8000/graphql/`

### 2) Frontend (Vite)

From `frontend/`:

```powershell
npm install
npm run dev
```

Frontend:

- `http://127.0.0.1:5173/`

## Environment variables

### Frontend (`frontend/.env`)

Copy `frontend/.env.example` → `frontend/.env`.

- `VITE_GRAPHQL_URL`
  - default: `http://localhost:8000/graphql/`
- `VITE_DEFAULT_ORG_SLUG`
  - default: `acme`

### Backend (`backend/.env`)

Optional. The backend will boot with sensible defaults.

- `DJANGO_SECRET_KEY`
- `DJANGO_DEBUG` (`1`/`0`)
- `DJANGO_ALLOWED_HOSTS` (comma separated)

Database:

- **Force SQLite**: `DJANGO_USE_SQLITE=1`
- Postgres settings (if using Postgres):
  - `DB_ENGINE` (default: `django.db.backends.postgresql`)
  - `DB_NAME`, `DB_USER`, `DB_PASSWORD`, `DB_HOST`, `DB_PORT`

Note: if Postgres drivers aren’t available, the backend falls back to SQLite automatically.

## Demo data

Seed realistic demo content:

```powershell
python manage.py seed_demo --reset --min-projects 10
```

The seed creates multiple orgs and fills them with projects, tasks, and comments.

## Keyboard shortcuts

- `Ctrl/⌘ + K` — command palette
- `/` — command palette (when not typing)
- `Esc` — close dialogs/panels

## Testing

Frontend tests (from `frontend/`):

```powershell
npm test
```

## Troubleshooting

- **npm cannot find package.json**
  - Make sure you run `npm` commands from `frontend/`.
- **Wrong Python environment / missing packages**
  - Ensure you’re using `backend/.venv` when running Django.
- **OneDrive path / venv issues**
  - Create the venv outside OneDrive (e.g. `%USERPROFILE%\.virtualenvs\projectflow`).
- **Port already in use**
  - Backend uses `8000`, frontend uses `5173`.
- **No data showing / looks empty**
  - Run `python manage.py seed_demo --reset --min-projects 10`.

## Notes for reviewers

- This project is intentionally UI‑forward: motion, glass, and micro‑interactions are part of the “flagship” goal.
- Multi‑tenancy is enforced via middleware + resolver guards.
