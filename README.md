# Sarvuday

The web and mobile clients share one FastAPI backend for authentication, appointments, counselling, messaging and wellbeing records.

| Directory   | Purpose                                                        | Setup                              |
| ----------- | -------------------------------------------------------------- | ---------------------------------- |
| `backend/`  | FastAPI `0.168.3` / SQLAlchemy `2.1.10` / Alembic `1.20.1` API | [Backend guide](backend/README.md) |
| `frontend/` | React `19.3.1` / Vite `8.4.4` / Router `7.18.8` web application | [Web guide](frontend/README.md)    |
| `mobile/`   | Expo SDK `58.0.7` / React Native `0.88.2` / TypeScript `6.0.3` app | [Mobile guide](mobile/README.md)   |
| `.agents/`  | Local coding-assistant skills                                  | Untracked local tooling            |

Each application is self-contained with its own dependencies, lockfile, `.gitignore` and formatting config (`.prettierrc.json` in `frontend/` and `mobile/`). `.git/` holds repository history. Installed dependencies (`frontend/node_modules/`, `mobile/node_modules/`, `backend/venv/`) are local and untracked.

## Run locally

Start the backend first, then either client. Each application reads its own `.env` file. Client environment values are public build configuration; backend credentials belong only on the server.

Run each block below in a separate terminal, starting from the repository root.

```powershell
cd backend
.\venv\Scripts\Activate.ps1
python -m pip install -r requirements.txt
uvicorn app.main:app --reload --host 127.0.0.1 --port 8000
```

```powershell
cd frontend
npm ci
npm run dev
```

```powershell
cd mobile
npm ci
npm start
```

Prepare the database schemas using the backend guide before the first API startup. The web development server uses port 5180. Configure the mobile API URL with an address reachable from the device.

## Where changes belong

- Backend endpoints belong in `app/routes/`; business rules belong in `app/services/`; persisted SQL records belong in `app/models/`; request and response shapes belong in `app/schemas/`.
- Web navigation and access requirements live in `frontend/src/routes.js`. Page files compose feature components; `frontend/src/utils/axiosInstance.js` owns authentication headers and API errors, using the request helper in `frontend/src/utils/api.js`.
- Mobile route files live in `mobile/src/app/`. Shared screens, forms, booking and calls live in `mobile/src/components/`. `mobile/src/api/client.ts` owns authenticated requests, backed by `mobile/src/api/contract.ts` and the generated `mobile/src/api/api-types.d.ts`.
- Database changes belong in `backend/migrations/`. Run preparation before starting API workers.

Use descriptive names, format code consistently, and comment decisions that are not evident from the code. Reuse existing request clients and screen components before adding another abstraction. Keep generated builds, reports, logs and dependencies out of Git.

## Deployment

The web client uses [frontend/netlify.toml](frontend/netlify.toml). Set Netlify's Base directory to `frontend` so it finds the configuration and installs the web client's dependencies. Render runs the backend with `backend` as its root directory; its build and start commands are documented in the backend guide. Mobile release settings live in `mobile/app.json` and `mobile/eas.json`.

AI replies use the OpenAI API through the backend. Configure `OPENAI_API_KEY` on the server; model binaries and a separate inference server are unnecessary.

PostgreSQL is the only application database (via SQLAlchemy 2.1 asyncio and Alembic; Prisma is not used in this repository). The [backend guide](backend/README.md#database-architecture) explains table ownership, transactional updates, backups and hosted security requirements.

JavaScript and TypeScript formatting follows the `.prettierrc.json` in `frontend/` and `mobile/`. Keep comments focused on ownership rules, compatibility requirements and decisions that would otherwise be unclear.

## API contracts and repository checks

The clients keep their own dependencies and lockfiles; there is no dependency hoisting between React web and Expo, and no root `node_modules/`.

FastAPI request/response schemas are the source of truth. `mobile/src/api/api-types.d.ts` is generated and committed so client builds do not require backend credentials. `mobile/src/api/contract.ts` and `frontend/src/utils/api.js` format requests while each app keeps its own Axios authentication, persistence and expired-session handling. Use canonical `/user` endpoints; `/normal_user` remains available for older builds but is excluded from the published contract.

After changing an API request or response model, run from `mobile/`:

```bash
npm run api:generate
npm run check
```

The check command verifies API contract freshness, web lint/build and mobile types. It does not require Docker, use database credentials or run a test suite. Python comes from `backend/venv` when present, or the `PYTHON` environment variable.

Run `npm run check:full` in `mobile/` before releasing a mobile change; it additionally exports Android, iOS and Expo web. Keep production bundles and test output out of Git.
