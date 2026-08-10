---
name: okf-specialist-architecture-extraction
description: Infer an evidence-backed logical architecture, bounded contexts, subsystem dependencies, and runtime topology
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

# OKF Architecture Extraction

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Infer the logical architecture from repository evidence. Read `okf/_report/project-inventory.md` and `okf/_report/repository-structure.md` when available; if an input is missing or stale, continue from repository evidence.

## Analyze

- Architectural style, only when structure, configuration, and execution paths support the label
- Bounded contexts evidenced by domain vocabulary, APIs, persistence boundaries, package boundaries, or explicit documentation
- Major logical subsystems, their responsibilities, and dependency directions between them
- Entrypoints and runtime topology across processes, services, workers, data systems, and external systems
- Cross-cutting concerns only when clearly implemented
- Capability boundaries that span technical layers, and interactions that coordinate more than one capability

Trace imports, calls, API contracts, event producers and consumers, manifests, deployment definitions, and process entrypoints. Assess candidate capabilities from discovery and repository structure against these traces.

## Output

Create or replace this skill's content in `okf/architecture/overview.md` under the profile write semantics, with:

1. YAML metadata with fixed values `type: Architecture Overview`, `area: architecture`, `slug: architecture/overview`, and `document_type: anchor`
2. Evidence base and confidence summary
3. Architectural style
4. Bounded contexts
5. Major subsystems
6. Capability boundaries and composed-capability interactions
7. Dependency directions
8. Runtime topology
9. Cross-cutting concerns
10. Active architectural decisions and rationale when evidenced
