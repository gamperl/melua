# PLAN-0001: Application foundation

**Status:** anchoring
**Complexity:** standard
**Updated:** 2026-08-11T13:30:00Z
**Accepted:** 2026-08-11T10:01:01Z

> **TL;DR.** One documented application skeleton gives every later epic stable owner boundaries, shared contracts, validated configuration, and safe local workflows.

## Outcome

**Problem:** melua has an agreed architecture but no runnable repository: no dependency manifests, no application code, no configuration loading, no local dependencies, and no trusted commands. PLAN-0003 through PLAN-0010 therefore cannot name owner paths, proof targets, or verification commands, and every stack choice they would otherwise make implicitly risks incompatible owners.

**Goal:** A contributor or implementation agent can clone melua, configure documented local values, run the React progressive web application and the Cloud Run-compatible API against local dependencies, and prove the result with bounded repository commands, without any production credential or shared data.

**Outcome:** One documented application skeleton gives every later epic stable owner boundaries, shared contracts, validated configuration, and safe local workflows.

## Scope

### Included

- Root Yarn 4 workspace with application, backend, and shared packages under the @melua scope, one lockfile, and composite setup, dev, build, format, lint, typecheck, and test scripts.
- Vite 8 and React 19 progressive web application shell with accessible layout primitives, routed German-labelled placeholders for the six feature areas, static manifest and icons, and a vite-plugin-pwa service worker with a deterministic update path.
- Express 5 API process with PORT binding, connect-then-listen startup, MongoDB connection lifecycle, liveness /health, readiness /ready, static hosting of the built web bundle, SPA fallback, structured logging, and SIGTERM drain.
- Validated configuration modules — a fail-fast schema for the API and VITE_-only client configuration — with .env.example placeholders covering the local, test, and production environments.
- ObjectStorage port with a filesystem fake bound for local and test runs, selected by validated configuration rather than ambient credentials.
- shared workspace exposing, through subpath exports, only the contracts both runtimes consume in this Plan.
- Client data seam — a repository-provider context that keeps network and local-storage access out of views.
- German locale resource with translation and language contexts, and the product name behind one configurable key.
- DESIGN.md token contract and an Emotion theme carrying the 360 px and 1280 px breakpoints plus the shell's colour and spacing tokens.
- Local MongoDB through infra/local/docker-compose.yml for development and ephemeral mongodb-memory-server for tests.
- Baseline formatting, linting, typechecking, and build checks for every workspace.
- Root README documenting setup, start, build, test, and verification commands, and one nested AGENTS.md per workspace carrying that workspace's conventions.
- backend/openapi.yaml seeded with /health and /ready plus the docs:api rendering script that establishes the endpoint-documentation rule.
- Foundation proof suites — node:test specs under backend/test and Playwright specs under application/test/foundation.

### Non-goals

- Registration, login, sessions, and authorization rules, which belong to PLAN-0003.
- Recipe, catalog, revision, media, search, and synchronization behavior, which belong to PLAN-0004 through PLAN-0009.
- Dexie, the IndexedDB schema, and live-query reactivity, which belong to PLAN-0006.
- Dockerfile, deployment.yml, build-docker.sh, CI workflows, monitoring, and any production deployment, which belong to PLAN-0010.
- Shared Playwright harness, fixtures, and deterministic test-support packages, which belong to PLAN-0010.
- Final visual design, branding, logo, and the public product name.
- Staging and beta environments.
- CORS configuration, rate limiting, and authentication middleware.
- Paid tiers, billing, tags, categories, meal planning, shopping lists, social features, and AI recipe generation.

### Owner boundary

- `package.json — root private workspace manifest, packageManager pin, and composite scripts`
- `.yarnrc.yml — nodeLinker configuration`
- `yarn.lock — single root lockfile`
- `.prettierrc.js — formatting baseline`
- `eslint.config.js — flat ESLint configuration consumed by every workspace lint script`
- `.gitignore — secret and build-output hygiene`
- `.env.example — non-secret local configuration placeholders`
- `README.md — setup, start, build, test, and verification documentation`
- `application/package.json`
- `application/tsconfig.json`
- `application/vite.config.ts — build, dev proxy, and vite-plugin-pwa configuration`
- `application/playwright.config.ts — foundation browser runner; the shared harness belongs to PLAN-0010`
- `application/index.html — document shell`
- `application/public/ — icons, manifest assets, and robots.txt`
- `application/DESIGN.md — design-token contract`
- `application/AGENTS.md — nested agent guidance for the web workspace`
- `application/src/main.tsx — client entry point`
- `application/src/App/ — application shell, routing, route placeholders, offline state, client configuration`
- `application/src/layouts/ — accessible global layout primitives`
- `application/src/contexts/ — translation, language, and repository-provider wiring only`
- `application/src/locales/de.json — German locale resource including the product name`
- `application/src/styles/ — Emotion theme and responsive breakpoint tokens`
- `application/test/foundation/ — foundation browser specs`
- `backend/package.json`
- `backend/tsconfig.json`
- `backend/tsconfig.test.json`
- `backend/openapi.yaml — hand-maintained API documentation seeded with /health and /ready`
- `backend/AGENTS.md — nested agent guidance for the API workspace`
- `backend/src/index.ts — process entry, PORT binding, startup order, SIGTERM drain`
- `backend/src/app.ts — Express app assembly, security headers, static hosting, SPA fallback`
- `backend/src/logger.ts — structured logging`
- `backend/src/config/ — environment schema and fail-fast validation`
- `backend/src/infra/mongo/ — connection lifecycle and readiness probe; collections and indexes belong to PLAN-0004`
- `backend/src/infra/storage/ — ObjectStorage port and filesystem fake; media metadata contracts belong to PLAN-0004`
- `backend/src/features/health/ — liveness and readiness endpoints`
- `backend/test/ — foundation node:test specs`
- `shared/package.json — subpath exports map`
- `shared/tsconfig.json`
- `shared/tsconfig.build.json`
- `shared/src/ — only the contracts both runtimes consume in this Plan`
- `shared/AGENTS.md — nested agent guidance for the contracts workspace`
- `infra/local/docker-compose.yml — local MongoDB only; deployment configuration under infra/ belongs to PLAN-0010`

## Constraints and invariants

- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-01:** TypeScript is used in all three workspaces on Node.js 24 LTS with TypeScript ^6.0.2, and every workspace sets strict, isolatedModules, skipLibCheck, and forceConsistentCasingInFileNames.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-02:** Yarn 4.2.2 workspaces with nodeLinker node-modules and one root lockfile; no Nx, Turborepo, Lerna, or pnpm; workspaces are application, backend, and shared under the @melua scope.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-03, narrowed by human answer 2026-08-10 excluding cors and express-rate-limit:** The API is Express 5 in TypeScript compiled by tsc to dist/ and started with node dist/index.js; runtime dependencies are limited to express, mongodb, helmet, dotenv, and winston, and console logging is forbidden.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-04:** The web client is Vite 8 with @vitejs/plugin-react, React 19, react-router-dom 7, and Emotion, and its service worker is generated by vite-plugin-pwa rather than hand-written.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-05:** One Cloud Run origin serves everything — the backend hosts the built web bundle from backend/public and exposes /api/*, /health, /ready, and an SPA fallback — so no CORS layer and no configured API base URL exist.
- **human — human answer 2026-08-10 resolving .anchor-plan/PLAN-0001-application-foundation/decisions.md D-05 against AGENTS.md's no-barrel rule:** shared publishes its contracts through a subpath exports map with no index barrel, and both runtimes depend on it as "@melua/shared":"workspace:*" without code generation.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-06:** Object storage is reached only through the ObjectStorage port; local and test runs bind a filesystem fake writing under a git-ignored directory, and the driver is chosen by validated configuration, never by ambient credential discovery.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-07:** The client baseline is the last two versions of Chrome, Edge, and Firefox plus Safari and iOS Safari 16.4+, a 360 px mobile floor, a 1280 px desktop reference, WCAG 2.2 AA as the conformance target, and German as the primary UI language.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-08, superseding outline.md line 33's staging mention:** The environments are local, test, and production only; local configuration comes from a git-ignored .env with a committed .env.example, and production values come from Cloud Run environment variables with secrets injected by secretKeyRef.
- **human — human answer 2026-08-10 closing decisions.md open item 4:** Route placeholders use locale-independent English paths with German labels: /login Anmelden, / Meine Rezepte, /discover Entdecken, /recipes/:recipeId Rezept, /recipes/new Neues Rezept, /recipes/:recipeId/cook Kochmodus.
- **human — outline.md line 73 with human answer 2026-08-10 closing decisions.md open item 2:** The product name resolves from one app.name key in application/src/locales/de.json with the value "melua"; no component, document title, or manifest hard-codes display text, and "Mila" and "Numa" are forbidden.
- **human — human answer 2026-08-10 narrowing .anchor-plan/PLAN-0001-application-foundation/decisions.md D-09:** The client data seam is a repository-provider context only; Dexie, the IndexedDB schema, and live-query reactivity are deferred to PLAN-0006.
- **human — human answer 2026-08-10 closing decisions.md open item 5:** application ships a DESIGN.md token contract plus an Emotion theme holding the 360 px and 1280 px breakpoints and the shell's colour and spacing tokens.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-10:** Tests use node:test through tsx for the backend and Playwright for the browser, with no frontend unit runner, and MongoDB in tests comes from mongodb-memory-server so no Docker is required.
- **human — human answer 2026-08-10 selecting an automated check over application/dist:** The Playwright runner builds and previews the production bundle, because vite-plugin-pwa emits the service worker and precache manifest only on build and the bundle-content check must inspect real build output.
- **human — human answer 2026-08-10 with outline.md line 43:** Container and deployment artifacts are excluded; Cloud Run compatibility is established in code through PORT binding, statelessness, and SIGTERM drain, and is proven by process tests.
- **human — .anchor-plan/PLAN-0001-application-foundation/decisions.md D-05 with human answer 2026-08-10:** backend/openapi.yaml is hand-maintained documentation seeded with /health and /ready, an endpoint change is incomplete until it is updated in the same change, and it is rendered by the root docs:api script.
- **repository — .anchor-plan/PLAN-0003-identity-and-access/outline.md and the PLAN-0007 through PLAN-0009 outlines:** Route placeholders and the data seam live under application/src/App and application/src/contexts, because every application/src/features subtree is claimed by the provisional owner boundaries of PLAN-0003, PLAN-0007, PLAN-0008, and PLAN-0009.
- **repository — AGENTS.md:** One capability has one owning slice, shared code carries only contracts, primitives, and infrastructure facts, and no central aggregate, registry, or barrel re-export is introduced.
- **Invariant:** When required configuration is missing or malformed, the affected process shall abort startup with a bounded error naming the key and shall not include its value.
- **Invariant:** While the web client is built, the emitted bundle shall contain no configuration key or value that is not VITE_-prefixed.
- **Invariant:** When GET /ready reports ready, the process shall have completed configuration validation and shall hold a live MongoDB connection and a usable storage binding.
- **Invariant:** When the application shell has loaded successfully at least once, opening the shell while offline shall render an application-controlled offline state rather than the browser's network error.
- **Invariant:** While a transport contract is shared, the client and the API shall import it from the single @melua/shared subpath export rather than from a local copy.
- **Invariant:** While the API serves requests, it shall retain no request-scoped state in the process between requests.
- **Invariant:** When the process receives SIGTERM, it shall stop accepting new connections, close the MongoDB connection, and exit within the documented drain window.
- **Invariant:** Where a view renders data, it shall read through the repository provider rather than calling the network or local storage directly.
- **Invariant:** When local setup runs from a clean checkout, no step shall deploy, publish, or read shared production data.

## Risks and responses

- **Risk:** Service-worker caching can keep serving a stale application bundle after a new build.
  - **Response:** When a new build is produced, the service worker shall precache content-hashed assets and shall follow one deterministic update-and-activation path.
- **Risk:** The filesystem storage fake does not reproduce Google Cloud Storage signed URLs, conditional writes, or metadata visibility.
  - **Response:** If behavior depends on a Google Cloud Storage guarantee, then it shall stay behind the ObjectStorage port and its integration proof shall belong to PLAN-0010.
- **Risk:** A foundation-wide scaffold invites unused abstraction that later epics must work around.
  - **Response:** If a module, package, or dependency has no consumer inside this Plan, then it shall not be added.
- **Risk:** Environment files can leak credentials into version control or into the client bundle.
  - **Response:** If configuration carries a secret, then it shall be git-ignored, excluded from VITE_-prefixed variables, and represented in .env.example by a non-secret placeholder.
- **Risk:** Sibling outlines PLAN-0003 through PLAN-0010 name a non-existent PLAN-0002 as their foundation dependency and state owner paths in the rejected apps/ and packages/ layout.
  - **Response:** When a sibling epic enters intent, then it shall restate its foundation dependency as PLAN-0001 and its owner boundary in this Plan's workspace layout before implementation.
- **Risk:** No verification command can be trusted before the repository contains any manifest.
  - **Response:** When a verification command first exists in repository configuration, then implementation shall run it and record the observed result rather than assume it passes.

## User stories and behavior

### US-0001-01: Start and verify the application locally from a clean checkout

#### BDD-0001-01

- **Given:** A clean checkout on Node.js 24 with Yarn 4 available and the documented local configuration in place
- **When:** A contributor follows the documented setup, build, and start workflow
- **Then:** The web shell, the API, local MongoDB, and the filesystem storage fake become available without any production credential
- **Acceptance criteria and proof:**
  - AC-0001-01 — When the documented install and build commands complete on a clean checkout, the build shall emit shared/dist, backend/dist, and application/dist without any further manual step. → BT-0001-01
  - AC-0001-02 — When the local start workflow runs with the documented configuration, GET /health shall respond 200 and GET /ready shall respond 200 once MongoDB and the storage binding are usable. → BT-0001-02
  - AC-0001-03 — When the documented install command runs a second time without source changes, it shall succeed without modifying yarn.lock or any generated workspace state. → BT-0001-03
- **Edge and failure cases:**
  - EDGE-0001-01 (`error`) — If a required configuration key is missing or malformed, then the API shall exit non-zero during startup naming the key and shall not log or return its value. → BT-0001-04
  - EDGE-0001-02 (`boundary`) — If MongoDB or the storage binding is unreachable, then GET /ready shall respond 503 with the failing dependency identified while GET /health continues to respond 200. → BT-0001-05
  - EDGE-0001-03 (`permission`) — If a storage driver requiring Google Cloud credentials is not explicitly configured, then the process shall bind the filesystem fake and shall never attempt ambient credential discovery. → BT-0001-06

### US-0001-02: Navigate the installable, offline-capable German application shell

#### BDD-0001-02

- **Given:** The production web build is served in a supported browser
- **When:** A user loads the application and moves between the placeholder feature routes
- **Then:** The responsive German shell renders, route boundaries hold, and installability and offline metadata are present
- **Acceptance criteria and proof:**
  - AC-0001-04 — The production web build shall emit a web app manifest and a service worker whose precache manifest references the build's content-hashed asset filenames. → BT-0001-07
  - AC-0001-05 — While the viewport width is between 360 px and 1280 px, the shell shall render every route placeholder without horizontal page overflow. → BT-0001-08
  - AC-0001-06 — The shell shall expose banner, navigation, and main landmarks and shall make every navigation target reachable and operable by keyboard alone. → BT-0001-09
  - AC-0001-07 — When a user activates each of the six route placeholders, the shell shall render that placeholder's own heading and mark its navigation item current without a full document reload. → BT-0001-10
  - AC-0001-08 — The shell shall take every user-facing string, including the displayed product name, from the German locale resource rather than from text embedded in components. → BT-0001-11
- **Edge and failure cases:**
  - EDGE-0001-04 (`error`) — If the network is unavailable after a successful first load, then reopening the shell shall render the application's own German offline state rather than the browser's network error page. → BT-0001-12
  - EDGE-0001-05 (`empty`) — If no feature data exists yet, then each route placeholder shall render its documented empty state and shall not display fabricated content. → BT-0001-13
  - EDGE-0001-06 (`error`) — If an unknown path is requested, then the API shall serve the shell document for application routes and shall keep returning the JSON error contract for /api paths. → BT-0001-14

### US-0001-03: Share one contract definition and validate configuration at each trust boundary

#### BDD-0001-03

- **Given:** The client and the API need the same transport shapes and each process needs its own validated configuration
- **When:** A contract or configuration value is defined, consumed, or omitted
- **Then:** Both runtimes resolve one canonical definition and each rejects invalid configuration at its own boundary without exposing values
- **Acceptance criteria and proof:**
  - AC-0001-09 — The API shall serve its health, readiness, and error payloads from the contracts imported through @melua/shared subpath exports, and no rival declaration of those shapes shall exist in either workspace. → BT-0001-15
  - AC-0001-10 — When the API validates its environment at startup, every rejection message shall name only the offending key and shall omit the supplied value. → BT-0001-16
  - AC-0001-11 — The production web bundle shall contain no configuration key or value that is not VITE_-prefixed. → BT-0001-17
- **Edge and failure cases:**
  - EDGE-0001-07 (`error`) — If a server-only configuration key is given a VITE_ prefix, then the bundle check shall fail naming the offending key. → BT-0001-18

## Canonical examples

### Example 1: Missing MongoDB configuration when the API starts locally

- **Input:** ".env without MONGODB_URI, then yarn dev:backend"
- **Output:** "process exits non-zero after logging `invalid configuration: MONGODB_URI is required`; no supplied value appears in the output"
### Example 2: Readiness and liveness while the local MongoDB container is stopped

- **Input:** "GET /health and GET /ready with MongoDB stopped and the filesystem storage fake bound"
- **Output:** "GET /health → 200 {\"status\":\"ok\"}; GET /ready → 503 {\"status\":\"unready\",\"checks\":{\"mongo\":false,\"storage\":true}}"
### Example 3: Reopening a previously loaded shell without network

- **Input:** "load /, go offline, reload /"
- **Output:** "cached shell renders with the German offline notice from de.json; no browser network-error page and no blank document"

## Proof plan

- **BT-0001-01** (`planned`): manual — yarn install --immutable && yarn build, then confirm shared/dist, backend/dist, and application/dist exist with no interposed manual step; covers AC-0001-01; note: Manual proof, so no red/green cycle applies. Re-observed 2026-08-11 after this session's changes: with all four output directories deleted, yarn install --immutable then yarn build both exited 0 and shared/dist, backend/dist, application/dist, and the copied backend/public were all present with no interposed step.
- **BT-0001-02** (`planned`): test — backend/test/health-readiness.test.ts; covers AC-0001-02; red: Observed red 2026-08-11 before backend/src existed: node:test aborted test/health-readiness.test.ts with MODULE_NOT_FOUND resolving ../src/app and ../src/infra/mongo — 3 files, 0 pass, 3 fail.
- **BT-0001-03** (`planned`): manual — yarn install --immutable twice from a clean checkout, then confirm the second run exits zero and git status --porcelain reports no change to yarn.lock; covers AC-0001-03; note: Manual proof, so no red/green cycle applies. Re-observed 2026-08-11 after adding the root @playwright/test devDependency: two consecutive yarn install --immutable runs exited 0 and yarn.lock md5 was 437961ebe6b6b623781f713e0ce5249b before and after. Limitation — yarn.lock is still untracked, so git status cannot show modification; the md5 comparison substitutes.
- **BT-0001-04** (`planned`): test — backend/test/config-validation.test.ts; covers EDGE-0001-01; red: Observed red 2026-08-11 before backend/src existed: node:test aborted test/config-validation.test.ts with MODULE_NOT_FOUND resolving ../src/config — 3 files, 0 pass, 3 fail.
- **BT-0001-05** (`planned`): test — backend/test/health-readiness.test.ts; covers EDGE-0001-02; red: Observed red 2026-08-11 before backend/src existed: node:test aborted test/health-readiness.test.ts with MODULE_NOT_FOUND resolving ../src/app and ../src/infra/mongo — 3 files, 0 pass, 3 fail.
- **BT-0001-06** (`planned`): test — backend/test/storage-driver-selection.test.ts; covers EDGE-0001-03; red: Observed red 2026-08-11 before backend/src existed: node:test aborted test/storage-driver-selection.test.ts with MODULE_NOT_FOUND resolving ../src/infra/storage — 3 files, 0 pass, 3 fail.
- **BT-0001-07** (`planned`): test — application/test/foundation/pwa-assets.spec.ts; covers AC-0001-04; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-08** (`planned`): test — application/test/foundation/responsive-shell.spec.ts; covers AC-0001-05; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-09** (`planned`): test — application/test/foundation/accessible-navigation.spec.ts; covers AC-0001-06; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-10** (`planned`): test — application/test/foundation/route-navigation.spec.ts; covers AC-0001-07; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-11** (`planned`): test — application/test/foundation/localized-shell.spec.ts; covers AC-0001-08; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-12** (`planned`): test — application/test/foundation/offline-shell.spec.ts; covers EDGE-0001-04; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-13** (`planned`): test — application/test/foundation/route-navigation.spec.ts; covers EDGE-0001-05; red: Observed red 2026-08-11 before application/src/locales, styles, contexts, layouts, and the routed shell existed: every foundation spec aborted at collection with ENOENT opening src/locales/de.json, so no browser case ran.
- **BT-0001-14** (`planned`): test — backend/test/spa-fallback.test.ts; covers EDGE-0001-06; red: Observed red 2026-08-11 before app.ts hosted the bundle: all four test/spa-fallback.test.ts cases failed — unknown app route answered 404 instead of the shell and /api/recipes/unknown answered HTML instead of JSON — in a 19-case run with 5 failures.
- **BT-0001-15** (`planned`): test — backend/test/shared-contracts.test.ts; covers AC-0001-09; red: Observed red 2026-08-11 before shared/src/errors.ts existed: node:test aborted test/shared-contracts.test.ts with ERR_PACKAGE_PATH_NOT_EXPORTED for subpath ./errors of @melua/shared.
- **BT-0001-16** (`planned`): test — backend/test/config-validation.test.ts; covers AC-0001-10; red: Observed red 2026-08-11 before backend/src existed: node:test aborted test/config-validation.test.ts with MODULE_NOT_FOUND resolving ../src/config — 3 files, 0 pass, 3 fail.
- **BT-0001-17** (`planned`): test — application/test/foundation/bundle-secrets.spec.ts; covers AC-0001-11; red: Observed red 2026-08-11 with no locale resource in place: the spec aborted at collection with ENOENT opening src/locales/de.json; the first executed run then reported the value of STORAGE_DRIVER exposed.
- **BT-0001-18** (`planned`): test — application/test/foundation/bundle-secrets.spec.ts; covers EDGE-0001-07; red: Observed red 2026-08-11 with no locale resource in place: the spec aborted at collection with ENOENT opening src/locales/de.json; the first executed run then reported the value of STORAGE_DRIVER exposed.
- **VERIFY-0001-01** (`human`): `yarn install --immutable`
- **VERIFY-0001-02** (`human`): `yarn format:check`
- **VERIFY-0001-03** (`human`): `yarn lint`
- **VERIFY-0001-04** (`human`): `yarn typecheck`
- **VERIFY-0001-05** (`human`): `yarn build`
- **VERIFY-0001-06** (`human`): `yarn workspace @melua/backend test`
- **VERIFY-0001-07** (`human`): `yarn playwright install chromium`
- **VERIFY-0001-08** (`human`): `yarn workspace @melua/application test`

## Decisions

- **2026-08-10T21:03:45Z (agent):** Reuse disposition — the repository holds only .agents, .agent-rules, and .anchor-plan; no manifest, source, or test surface owns any of this capability, so this Plan creates the owners.
- **2026-08-10T21:03:45Z (human):** The foundation stays one epic, PLAN-0001; the PLAN-0002 dependency references in the PLAN-0003 to PLAN-0010 outlines are stale numbering, not a second foundation epic.
- **2026-08-10T21:03:45Z (human):** No container or deployment artifact in this epic; Cloud Run compatibility is code-level and Dockerfile, deployment.yml, build-docker.sh, and CI belong to PLAN-0010.
- **2026-08-10T21:03:45Z (human):** shared exposes contracts through a subpath exports map only, with no index barrel, so PLAN-0003, PLAN-0004, and PLAN-0005 add files without editing a path this Plan owns.
- **2026-08-10T21:03:45Z (human):** Route placeholders use locale-independent English paths with German labels, keeping the D-07 rule that adding a locale must not touch call sites.
- **2026-08-10T21:03:45Z (human):** The displayed product name is "melua" behind one app.name locale key consumed by the header, document title, and web manifest.
- **2026-08-10T21:03:45Z (human):** The application workspace ships both a DESIGN.md token contract and an Emotion theme, closing decisions.md open item 5 in favour of documenting token rules now.
- **2026-08-10T21:03:45Z (human):** shared carries only the contracts this Plan's runtimes consume; AC-0001-09 replaces the outline's recipe, catalog, revision, and event primitives, which stay with PLAN-0004 and PLAN-0005.
- **2026-08-10T21:03:45Z (human):** Backend runtime dependencies are express, mongodb, helmet, dotenv, and winston; cors and express-rate-limit are excluded as unused under same-origin serving with no public route.
- **2026-08-10T21:03:45Z (human):** The client data seam is a repository-provider context only; Dexie, the IndexedDB schema, and live-query reactivity move to PLAN-0006.
- **2026-08-10T21:03:45Z (human):** This epic seeds backend/openapi.yaml with /health and /ready plus the docs:api script, so PLAN-0005 extends one document instead of introducing a rival OpenAPI location.
- **2026-08-10T21:03:45Z (human):** The no-secret-in-bundle invariant is proven by an automated check over produced application/dist output, replacing the Dockerfile canary grep that left with the container artifacts.
- **2026-08-10T21:03:45Z (agent):** Route placeholders and the data seam live under application/src/App and application/src/contexts because every application/src/features subtree is claimed by PLAN-0003 and PLAN-0007 to PLAN-0009.
- **2026-08-10T21:03:45Z (agent):** Every verification command carries provenance human — the repository has no manifest yet, so these are Plan-defined target commands that implementation must run and record.
- **2026-08-10T21:03:45Z (agent):** Environments are local, test, and production per decisions.md D-08; outline.md line 33's staging environment is superseded and PLAN-0010 may add a beta tier.
- **2026-08-10T21:12:30Z (repository):** One nested AGENTS.md per workspace is in scope because the D-05 target layout lists them and the root AGENTS.md requires reading the nearest nested file for the area being changed.
- **2026-08-10T21:03:45Z (agent):** Complexity is standard — this Plan carries no authorization, payment, privacy, migration, or data-integrity behavior; auth is PLAN-0003 and persistence semantics are PLAN-0004.
- **2026-08-11T00:00:00Z (human):** BT-0001-01 and BT-0001-03 move from inspection of README.md to bounded manual command proof, because AC-0001-01 and AC-0001-03 assert executable build and install behavior.
- **2026-08-11T10:01:01Z (human):** Human approved PLAN-0001 as revised, setting status accepted and authorizing implementation to begin.
- **2026-08-11T10:02:40Z (agent):** implement: entering initial mode for the whole accepted Plan; no prove defect or review finding is in play, so no repair finding IDs apply.
- **2026-08-11T10:30:32Z (human):** implement: human approved the pre-edit checkpoint — environment, reference patterns consulted, scenario-to-file map, and the Plan-mandated deviations from the reference repository.
- **2026-08-11T10:30:32Z (human):** Root yarn build copies application/dist into backend/public, satisfying AC-0001-01 and the D-05 backend/public static root without a manual step and without the deferred Dockerfile.
- **2026-08-11T10:30:32Z (human):** Vite resolves to 8.2.1 under decisions.md's ^8.0.5 range; the human accepted its 5-day release age against the 7-day preference.
- **2026-08-11T10:30:32Z (human):** Implementation is split by story across sessions; this session lands the workspace scaffold and US-0001-01, leaving US-0001-02 and US-0001-03 to resume from this Plan's decisions.
- **2026-08-11T11:05:00Z (agent):** US-0001-01 green: 13 backend node:test cases pass and BT-0001-01 and BT-0001-03 were observed manually; format:check, lint, typecheck, and build all exit 0.
- **2026-08-11T11:05:00Z (agent):** Yarn needed an explicit empty yarn.lock because a stray /Users/lukas/package.json made it treat melua as a nested workspace; the lockfile is an owned path, so no boundary widening was required.
- **2026-08-11T11:05:00Z (agent):** The web bundle copy is an inline cp in the root build:bundle script rather than scripts/copy-web-bundle.mjs, because scripts/ is outside intent.owner_boundary[].
- **2026-08-11T11:05:00Z (agent):** format:check is scoped to the three workspaces, infra yaml, and root config instead of the repository root, so it never reformats the .agents and .anchor-plan files this Plan does not own.
- **2026-08-11T11:05:00Z (agent):** Removal pass cut four consumer-less additions: shared/src/errors.ts with its subpath export, ObjectStorage.put with its test, express.json(), and the unreferenced ApiErrorResponse OpenAPI schema.
- **2026-08-11T11:05:00Z (agent):** Session checkpoint: US-0001-01 complete; US-0001-02 (shell, routing, PWA, offline, a11y) and US-0001-03 (shared contracts, bundle secret check) remain, so status stays implementing.
- **2026-08-11T12:00:00Z (agent):** implement: resuming initial mode for the remaining stories US-0001-02 and US-0001-03; no prove defect or review finding is in play, so no repair finding IDs apply.
- **2026-08-11T12:05:00Z (human):** implement: human approved the US-0001-02 and US-0001-03 pre-edit checkpoint — environment, consulted patterns, scenario-to-file map, and the three named deviations.
- **2026-08-11T12:05:00Z (human):** index.html ships no title, the shell sets document.title from app.name, and vite.config.ts generates the manifest from de.json, so public/ holds only icons and robots.txt.
- **2026-08-11T12:05:00Z (human):** vite-plugin-pwa registerType moves from prompt to autoUpdate, because prompt without a prompt component leaves an update waiting forever and fails the deterministic-update risk response.
- **2026-08-11T12:05:00Z (human):** The repository-provider seam exposes one connectivity repository wrapping navigator.onLine and its events, consumed by the offline notice, so the seam has a real consumer.
- **2026-08-11T12:05:00Z (human):** shared/src/errors.ts and the OpenAPI ApiErrorResponse schema, cut as consumerless earlier, return now because AC-0001-09 and EDGE-0001-06 give them their first consumer in the /api JSON 404.
- **2026-08-11T13:30:00Z (agent):** US-0001-02 green: the routed German shell, layout landmarks, Emotion theme, generated manifest, and offline state land with 19 Playwright cases and 4 spa-fallback node:test cases passing.
- **2026-08-11T13:30:00Z (agent):** US-0001-03 green: shared/src/errors.ts plus its subpath export back the /api JSON 404, and the bundle check over application/dist reports no non-VITE_ configuration.
- **2026-08-11T13:30:00Z (agent):** The layout takes navigation items as a prop typed by its own NavigationItem interface, so layouts/ never imports the App/ route table and the dependency runs one way.
- **2026-08-11T13:30:00Z (agent):** navigator.onLine reports true in a document Chromium reloads while offline, so the connectivity repository confirms reachability with a HEAD request to an unprecached path.
- **2026-08-11T13:30:00Z (agent):** The probe targets /connectivity-probe rather than a precached asset, because the service worker would answer a precached URL offline and report false reachability.
- **2026-08-11T13:30:00Z (agent):** @playwright/test was added to the root devDependencies so the human-provided VERIFY-0001-07 command yarn playwright install chromium resolves at the repository root.
- **2026-08-11T13:30:00Z (agent):** The bundle check matches server-only key names, and values only when long and not plain words, because filesystem and melua occur in library code and in the locale resource.
- **2026-08-11T13:30:00Z (agent):** Removal pass cut body overflow-x hidden and max-width, the unused img/svg rule, and the index.html theme-color meta; the first two would have masked the 360 px overflow they are proven against.
- **2026-08-11T13:30:00Z (agent):** No client config module was added: no acceptance criterion consumes VITE_APP_ENV, and the bundle check already enforces the VITE_-only rule, so an unused module would violate the no-consumer rule.
- **2026-08-11T13:30:00Z (agent):** implement: complete, ready for anchor. Backend 19/19 and application 19/19 pass; format:check, lint, typecheck, build, and two consecutive immutable installs all exit 0.
