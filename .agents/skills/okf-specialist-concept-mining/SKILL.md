---
name: okf-specialist-concept-mining
description: Mine significant capabilities and cross-cutting concepts into canonical, evidence-backed OKF area pages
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

# OKF Concept Mining

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Identify significant business capabilities and cross-cutting technical concepts represented in the repository and create or update one canonical, capability-oriented document per concept.

## Concept selection

Inspect source, schemas, APIs, events, tests, configuration, documentation, and existing OKF discovery and architecture documents. A concept is significant when it has a durable domain or system meaning, multiple responsibilities or interactions, a public contract, persistent data, operational relevance, or repeated use across the repository.

Examples include `Matching`, `Booking`, `Authentication`, `Messaging`, `Plugin`, and `Search`. Do not create pages for incidental classes, utility functions, language primitives, or every database table unless they independently meet the significance criteria. Do not infer concept significance or definitions from names alone.

## Canonicalization

Create or update each selected concept at `okf/<area>/<concept-slug>.md`, using an evidence-backed lowercase kebab-case area and slug. Do not claim a fixed path declared by another specialist. When updating an existing anchor, change only concept-mining content under the profile write semantics.

## Knowledge assessment

Assess every selected concept against the profile's capability knowledge dimensions using source, schemas, interfaces, events, tests, configuration, and authoritative documentation. A path mapping or file inventory alone is not meaningful coverage. Document each applicable dimension under a concise concept-specific heading, and route important unresolved dimensions through the profile uncertainty contract.

## Required page format

Each canonical capability or concern page must contain:

1. YAML metadata with fixed value `document_type: anchor`, evidence-backed `owned_paths` when stable implementation ownership exists, and a non-empty descriptive official OKF `type`: `Product Capability` for end-to-end product capabilities and `Technical Concept` for cross-cutting technical concepts, unless repository evidence supports a more descriptive self-explanatory type
2. `## Purpose`
3. `## Responsibilities`
4. Evidence-backed sections for each applicable knowledge dimension, using headings appropriate to the concept
5. `## Important files`
6. `## Dependencies`, distinguishing code, data, infrastructure, and external dependencies when applicable
7. `## Related concepts`
8. `## Composed capabilities` when the documented interaction coordinates more than one capability
9. `## Decisions and rationale` when active decisions are evidenced

Retain candidate canonical terms, one-sentence definitions, and aliases in the relevant anchor prose. Creating indexes and catalogs is outside this skill's write boundary.
