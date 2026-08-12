# application/AGENTS.md

`@melua/application` — Vite 8 + React 19 progressive web application, styled with Emotion. German is
the primary UI language. Read the root `AGENTS.md` first.

## Commands

- `yarn workspace @melua/application dev` — Vite dev server on port 3000, proxying `/api` to the API
- `yarn workspace @melua/application build` — emits `dist/`, including the generated service worker
- `yarn workspace @melua/application test` — Playwright specs under `test/`
- `yarn workspace @melua/application typecheck`
- `yarn workspace @melua/application lint`

Playwright needs its browser once: `yarn playwright install chromium`.

## Conventions

- **No hard-coded user-facing text.** Every string, including the product name, comes from
  `src/locales/de.json`. Adding a language must not touch call sites.
- **Locale-independent route paths.** Paths stay English (`/recipes/:recipeId`); labels are
  translated.
- **Read data through the repository provider.** Views never call the network or local storage
  directly; they go through the context in `src/contexts/`.
- **Only `VITE_`-prefixed configuration reaches the bundle.** A server-only key must never be given a
  `VITE_` prefix — the build is checked for this.
- **Design tokens live in `src/styles/`** and are documented in `DESIGN.md`. Use tokens, not literal
  colours or spacing values.
- **Accessibility is a requirement, not a polish step.** WCAG 2.2 AA is the target: landmarks,
  keyboard operability, and visible focus.
- **Responsive floor and reference.** 360 px mobile floor, 1280 px desktop reference, with no
  horizontal page overflow between them.
- **The service worker is generated.** `vite-plugin-pwa` builds the precache manifest from the
  content-hashed assets; never hand-write a cache list.

## Layout

| Path | Owns |
| --- | --- |
| `src/main.tsx` | Client entry point |
| `src/App/` | Application shell, routing, offline state |
| `src/layouts/` | Accessible global layout primitives |
| `src/contexts/` | Translation, language, and repository-provider wiring |
| `src/locales/` | Locale resources |
| `src/styles/` | Emotion theme, breakpoints, tokens |
| `test/` | Playwright specs |
