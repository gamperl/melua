# shared/AGENTS.md

`@melua/shared` — the contracts both the web application and the API import. Read the root
`AGENTS.md` first.

## Commands

- `yarn workspace @melua/shared build` — emits `dist/` via `tsconfig.build.json`
- `yarn workspace @melua/shared typecheck`
- `yarn workspace @melua/shared lint`

Both runtimes consume `dist/`, so run the build after changing a contract or dependent typechecks
will see stale declarations.

## Conventions

- **Subpath exports only, no barrel.** Every module is published as its own subpath in
  `package.json#exports` (`@melua/shared/health`, `@melua/shared/errors`). Adding a contract adds a
  subpath; it never edits a central `index.ts`, so parallel work does not contend on one file.
- **Contracts, primitives, and infrastructure facts only.** Never feature policy, never business
  rules. If only one runtime needs it, it belongs to that runtime.
- **One canonical definition.** A shared transport shape must not be re-declared in `application/`
  or `backend/`. Import it from its subpath.
- **No runtime dependencies.** Keep this workspace dependency-free so both a browser bundle and a
  Node process can consume it.
- **Type-only where possible.** Prefer interfaces and small pure helpers; anything stateful belongs
  to a runtime.
