---
name: okf-specialist-project-discovery
description: Inventory repository technologies, boundaries, services, infrastructure, documentation, and configuration without explaining architecture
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

# OKF Project Discovery

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Build an evidence-based inventory of the entire repository before any architectural interpretation. Inspect tracked source, manifests, lockfiles, workspace definitions, build scripts, CI files, deployment descriptors, infrastructure definitions, configuration, tests, and documentation.

## Detect

- Languages and notable versions
- Frameworks and runtime platforms
- Build tools, package managers, and workspace tools
- Deployment technologies
- Major modules, package and workspace boundaries
- Independently runnable services and processes
- Material runtime entrypoints, public surfaces, workers, event consumers, and scheduled triggers
- Public and shared contracts: APIs, routes, commands, schemas, DTOs, events, and integration boundaries
- Databases and persistence technologies
- Messaging, event, and queue systems
- Infrastructure and cloud technologies
- Authentication, authorization, trust boundaries, security controls, privacy constraints, and sensitive-data handling indicators
- Health, observability, logging, metrics, and alerting mechanisms
- Load-bearing design-system, accessibility, and localization sources
- Documentation sources, existing specification anchors, and repository guidance
- Configuration sources and precedence when explicitly evidenced
- Candidate product capabilities and cross-cutting concerns, without interpreting their architecture
- Candidate mappings from implementation paths to capability-oriented OKF areas and slugs

Distinguish direct declarations from weaker indicators; do not guess when evidence is absent.

## Output

Create or replace `okf/_report/project-inventory.md` with:

1. YAML metadata with fixed values `type: Project Inventory`, `area: _report`, `slug: _report/project-inventory`, `related: []`, and `document_type: report`
2. Analysis scope and exclusions
3. Languages
4. Frameworks and runtimes
5. Build and package tooling
6. Deployment technologies
7. Major modules
8. Package boundaries
9. Services, processes, and material runtime entrypoints
10. Public and shared contracts
11. Data stores
12. Messaging systems
13. Infrastructure
14. Security, privacy, and trust-boundary indicators
15. Operational and user-facing cross-cutting concerns
16. Documentation and existing specification anchors
17. Configuration sources
18. Candidate capability map with capability, proposed area, proposed slug, evidence-backed `owned_paths`, and candidate applicable shared knowledge dimensions
19. Unknowns and discovery limitations

Use compact tables where they improve scanability. Do not explain architectural style, subsystem interactions, dependency direction, business intent, or runtime behavior in this skill.
