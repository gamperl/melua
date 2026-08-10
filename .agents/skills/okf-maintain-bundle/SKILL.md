---
name: okf-maintain-bundle
description: Maintain a focused slice of an existing OKF bundle and close its relationships, catalogs, navigation, gaps, and validation without rerunning full initialization
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - user
  - model
---

# OKF Bundle Maintenance

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md). This skill owns incremental maintenance orchestration; the selected specialist skills remain authoritative for analysis methods, output contracts, and write boundaries.

## Use this skill when

- A repository change affects an existing anchor, durable contract, runtime flow, integration, practice, decision, or rationale;
- a significant new capability, public surface, process, or cross-cutting concern must be added to an existing bundle; or
- existing OKF content contradicts current repository evidence or its derived navigation is stale.

Do not use this skill to initialize a missing or materially incomplete bundle; invoke `okf-init-bundle` instead.

## Procedure

1. **Identify the affected knowledge.** Inspect current repository evidence and determine the changed behavior, contract, architecture, decision, or concern. Select the relevant specialist contracts and identify candidate owning concepts from `owned_paths`, capability boundaries, and current relationships.
2. **Inventory the existing bundle.** Read `okf/index.md`, `okf/ubiquitous-language.md`, and candidate anchors when present. Search by concept ID, title, canonical term, alias, and `owned_paths`. Extend the canonical owner rather than creating a near-duplicate.
3. **Reconcile terminology.** Use existing canonical terms before drafting prose. If evidence establishes a genuinely new term, retain its candidate definition and aliases in the relevant anchor prose for later catalog derivation; route unresolved terminology or ownership conflicts to the current gap report instead of guessing.
4. **Plan the minimum slice.** Identify only the anchors or reports that must change, any genuinely new concept, affected relationships, and derived index or catalog updates. Select the specialist skills that slice requires; preserve unrelated evidence-backed content and obey every selected specialist's write boundary.
5. **Update current knowledge.** Invoke each selected specialist using current repository evidence; do not reproduce its method here. Keep claims current-state-only and cited, and update the metadata the profile requires.
6. **Close downstream consistency.** Invoke `okf-specialist-relationship-builder` when concepts or relationships change; `okf-specialist-knowledge-gap-detection` when capability, ownership, semantic-dimension, runtime-entrypoint coverage, or uncertainty changes; `okf-specialist-bundle-refinement` whenever an index or catalog regeneration trigger applies. Finish with `okf-specialist-bundle-validation`; report defects without silently repairing them outside the responsible specialist. Do not invoke unaffected specialists by default.
7. **Report completion.** State the files changed, evidence inspected, specialist contracts applied, checks run, and unresolved findings. Do not claim the bundle is complete while validation defects remain unresolved.

## Write boundary

This orchestrator owns no OKF artifact directly. Scope every invoked specialist to the `okf/` content required by the maintenance slice and its declared write boundary. Do not modify application source or mutate Git state.
