# backend/AGENTS.md

`@melua/backend` — Express 5 API on Node 24, compiled by `tsc` to `dist/` and started with
`node dist/index.js`. It also serves the built web bundle from `backend/public`, so one Cloud Run
origin answers both the app and `/api/*`. Read the root `AGENTS.md` first.

## Commands

- `yarn workspace @melua/backend dev` — watch mode through tsx
- `yarn workspace @melua/backend test` — `node:test` specs under `test/`
- `yarn workspace @melua/backend typecheck` — `tsc --noEmit -p tsconfig.test.json`
- `yarn workspace @melua/backend lint`

## Conventions

- **No `console.*`.** Log through `src/logger.ts`; ESLint enforces this for `src/**`.
- **Fail fast on configuration.** `src/config/` validates the environment and names offending keys
  without printing their values. Never log or return a configuration value.
- **Connect before listening.** Readiness must never report ready on an unconnected process.
- **Stay stateless.** Keep no request-scoped state in the process between requests; the service
  scales horizontally.
- **Inject dependencies.** `createApp()` takes its collaborators as arguments so tests substitute
  fakes. Never reach for a module-level database handle.
- **Never write to a shared database in tests.** Use `mongodb-memory-server` or an injected fake.
- **Document endpoints in the same change.** An endpoint change is incomplete until
  `backend/openapi.yaml` is updated.

## Layout

| Path | Owns |
| --- | --- |
| `src/index.ts` | Process entry: configuration, startup order, PORT binding, SIGTERM drain |
| `src/app.ts` | Express assembly, security headers, static hosting, SPA fallback |
| `src/config/` | Environment schema and fail-fast validation |
| `src/logger.ts` | Structured logging |
| `src/infra/mongo/` | Connection lifecycle and readiness probe — not collections or indexes |
| `src/infra/storage/` | `ObjectStorage` port and the filesystem fake |
| `src/features/<name>/` | One feature slice: its routes, logic, and contracts |

Feature slices own their own behavior. Shared code carries contracts and infrastructure facts, never
feature policy.
