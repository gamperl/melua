---
name: okf-specialist-runtime-behaviour
description: Document evidenced startup, request lifecycles, jobs, events, schedules, and shutdown behavior
allowed-tools:
  - read
  - grep
  - glob
  - exec
  - edit
  - write
triggers:
  - user
  - model
---

# OKF Runtime Behaviour

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Document how the system behaves at runtime by tracing concrete entrypoints and execution paths.

## Analyze

- Process and service startup, initialization order, dependency construction, migrations, and readiness
- Incoming request lifecycles from transport boundary through handling, persistence, and response
- Background jobs, workers, retries, failure handling, and idempotency where evidenced
- Event flow: producers, brokers or transports, consumers, and side effects
- Scheduled work and its trigger configuration
- Graceful and forced shutdown behavior, signal handling, draining, and cleanup

Use source code, framework configuration, process manifests, deployment definitions, tests, and existing OKF discovery and architecture documents. Independently reconcile the discovered services, processes, public surfaces, workers, event consumers, and scheduled triggers against the repository; do not assume an earlier inventory is complete. Group entrypoints only when they share the same material lifecycle, state changes, boundaries, and failure behavior.

Build an entrypoint coverage matrix mapping every material entrypoint or justified group to its runtime actor, owning capability slug, documented flow, and evidence. Record an explicit current gap when an entrypoint's important behavior cannot be determined; never treat capability or `owned_paths` mapping alone as runtime coverage.

Follow call chains far enough to identify material state changes and boundaries. Assign capability-specific flows to their owning pages through `owned_paths`; reserve `okf/architecture/runtime.md` for cross-capability runtime actors, shared lifecycle behavior, and a navigable flow summary.

Do not assume framework-default behavior unless repository configuration or authoritative in-repository documentation confirms it; label any unavoidable framework-default statement separately.

## Output

Create or replace this skill's content in `okf/architecture/runtime.md` under the profile write semantics, with:

1. YAML metadata with fixed values `type: Runtime Behaviour`, `area: architecture`, `slug: architecture/runtime`, and `document_type: anchor`
2. Runtime actors and entrypoints
3. Entrypoint coverage matrix
4. Startup sequences
5. Request lifecycles, separated by materially different entrypoint and linked to owning capability pages
6. Background jobs
7. Event flows
8. Scheduled work
9. Shutdown sequences
10. Error, retry, and recovery behavior
11. Composed-capability interactions
12. Active runtime decisions and rationale when evidenced

Update owning capability pages with concise capability-specific runtime flows when they are material to that page, changing only runtime-flow content under the profile write semantics.
