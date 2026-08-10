---
name: okf-init-bundle
description: Coordinate complete initialization of an OKF bundle by invoking every specialist skill in dependency order
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - user
  - model
---

# Initialize an OKF Bundle

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md). This skill owns initialization orchestration; the specialist skills below own analysis methods, output contracts, and write boundaries.

## Use this skill when

- The repository has no OKF bundle;
- the existing bundle is materially incomplete and cannot be repaired as a focused maintenance slice; or
- the human explicitly requests complete regeneration.

Otherwise use `okf-maintain-bundle` for a focused change to a substantially complete bundle.

## Coordination rules

- Invoke each specialist rather than reproducing its method or output schema here.
- Run specialists sequentially by default; do not parallelize operations that may update the same anchor, relationship, report, catalog, or index.
- Treat the repository as authoritative; earlier generated output is a convenience input, not stronger evidence. If it is absent or stale, let a specialist continue from repository evidence when its contract permits, and retain the limitation in the appropriate current report.
- After each invocation, confirm the specialist completed its declared responsibility before proceeding. Surface blockers and partial results; never silently skip an invocation.
- Do not repair a specialist's output outside that specialist's declared responsibility.

## Dependency order

1. `okf-specialist-project-discovery`
2. `okf-specialist-repository-structure`
3. `okf-specialist-architecture-extraction`
4. `okf-specialist-concept-mining`
5. `okf-specialist-runtime-behaviour`
6. `okf-specialist-engineering-practices`
7. `okf-specialist-infrastructure`
8. `okf-specialist-build-delivery`
9. `okf-specialist-technical-debt`
10. `okf-specialist-semantic-enrichment`
11. `okf-specialist-relationship-builder`
12. `okf-specialist-knowledge-gap-detection`
13. `okf-specialist-bundle-refinement`
14. `okf-specialist-bundle-validation`

The order enforces: discovery and physical structure precede logical architecture; capability mining follows architecture; runtime, practices, infrastructure, delivery, debt, and rationale follow the initial capability anchors; relationship building follows every anchor-producing operation; gap detection evaluates the resulting anchors and relationships; refinement owns derived catalogs and navigation and follows gap detection; validation runs last, reports defects only, and never repairs the bundle.

## Completion

Report every specialist invoked and whether it completed, files changed, evidence or execution limitations, validation counts and unresolved findings, and anything skipped or partially completed. Do not describe the bundle as complete when a specialist was skipped, an invocation failed, or validation reports unresolved errors.

## Write boundary

This orchestrator owns no OKF artifact directly; all OKF writes occur through the invoked specialist's method and write boundary. Do not modify application source or mutate Git state.
