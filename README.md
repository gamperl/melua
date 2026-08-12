# melua

A React progressive web application with a stateless, Cloud Run-compatible API, MongoDB as the
authoritative structured store, and object storage for image binaries.

The repository is a Yarn 4 workspace with three packages:

| Workspace | Package | Purpose |
| --- | --- | --- |
| `application/` | `@melua/application` | Vite + React progressive web application |
| `backend/` | `@melua/backend` | Express API that also serves the built web bundle |
| `shared/` | `@melua/shared` | Transport contracts both runtimes import |

## Requirements

- Node.js 24 LTS (`node -v` → `v24.14.1` or newer 24.x)
- Yarn 4.2.2, activated through Corepack (`corepack enable`)
- Docker, for local MongoDB only. The test suite does not need it.

## Setup

```sh
corepack enable
yarn install
cp .env.example .env
```

`.env` is git-ignored and holds local, non-secret values. `.env.example` documents every key. Server
configuration is validated at startup and the process exits non-zero naming any missing or malformed
key, without printing its value. Only `VITE_`-prefixed keys reach the browser bundle.

## Start locally

Start MongoDB, then the two dev processes in separate shells:

```sh
docker compose -f infra/local/docker-compose.yml up -d
yarn dev:backend   # API on http://localhost:3002
yarn dev:app       # web app on http://localhost:3000, proxying /api to the API
```

Confirm the API is up:

```sh
curl -s localhost:3002/health   # {"status":"ok"}
curl -s localhost:3002/ready    # {"status":"ready","checks":{"mongo":true,"storage":true}}
```

`/health` is liveness and answers 200 as soon as the process listens. `/ready` is readiness and
answers 503 while MongoDB or the object storage binding is unusable, naming the failing dependency.

## Build

```sh
yarn build
```

This builds `shared/dist`, `backend/dist`, and `application/dist`, then copies the web bundle into
`backend/public` so one origin serves both the app and `/api/*` in production.

Run the production build locally with `yarn workspace @melua/backend start`.

## Test

```sh
yarn test           # backend then application
yarn test:backend   # node:test through tsx
yarn test:app       # Playwright
```

Backend tests start an ephemeral `mongodb-memory-server`, so they need no Docker and never touch a
shared database. Playwright needs its browser once: `yarn playwright install chromium`.

## Verification

Run these before handing work off:

```sh
yarn install --immutable
yarn format:check
yarn lint
yarn typecheck
yarn build
yarn workspace @melua/backend test
yarn playwright install chromium
yarn workspace @melua/application test
```

## API documentation

`backend/openapi.yaml` is hand-maintained. An endpoint change is incomplete until the same change
updates it. Render it to `docs/api.html` with `yarn docs:api`.

## Object storage

Object storage is reached only through the `ObjectStorage` port in `backend/src/infra/storage/`.
Local and test runs bind a filesystem fake that writes under the git-ignored `STORAGE_FILESYSTEM_ROOT`
directory. The driver comes from validated configuration; ambient credential discovery never happens.
