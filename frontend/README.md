# ProjectFlow Frontend

Premium, motion-first SaaS UI built with React 18 + TypeScript + Tailwind + Framer Motion.

If you’re looking for full setup + architecture details, start at the repo root:

- `../README.md`

## Run locally

From `frontend/`:

```powershell
npm install
npm run dev
```

App:

- `http://127.0.0.1:5173/`

## Environment

Copy `frontend/.env.example` to `frontend/.env`.

- `VITE_GRAPHQL_URL`
  - Default: `http://localhost:8000/graphql/`
- `VITE_DEFAULT_ORG_SLUG`
  - Default: `acme`

## Multi-tenancy (UI behavior)

The frontend automatically injects `X-ORG-SLUG` in Apollo requests.

- Default org slug is `acme`.
- You can switch tenants using the org switcher in the navbar.

## Keyboard shortcuts

- `Ctrl/⌘ + K`
  - Open command palette
- `/`
  - Open command palette (when not typing)
- `Esc`
  - Close dialogs/panels

## Notes

- The Kanban board supports drag & drop via dnd-kit.
- Animations respect `prefers-reduced-motion`.
