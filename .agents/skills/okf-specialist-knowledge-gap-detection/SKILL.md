---
name: okf-specialist-knowledge-gap-detection
description: Compare repository capabilities and paths with the OKF bundle to identify missing ownership, coverage, relationships, and contradictions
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

# OKF Knowledge Gap Detection

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Review the entire current OKF bundle against the entire repository and identify knowledge that is absent, incomplete, stale, or contradictory.

## Detect

- Repository paths with no meaningful OKF coverage through page `owned_paths`
- Services, processes, workers, entrypoints, public surfaces, or tests that map to no capability page
- Material runtime entrypoints lacking a documented flow, owning capability, evidence, or explicit current gap in the runtime coverage matrix
- Significant capabilities or cross-cutting concepts lacking canonical area-and-slug pages
- Applicable capability knowledge dimensions that are absent, superficial, unsupported, or represented only by a page or `owned_paths` mapping
- Public or shared contracts, data semantics, security or privacy boundaries, operational constraints, user-facing cross-cutting concerns, or durable verification guardrails that repository evidence makes material but no anchor preserves
- One capability split across technical-layer pages, or unrelated capabilities collapsed into one page
- Missing dependency edges, bidirectional `related` slugs, backlinks, or related-concept links
- Infrastructure and delivery mechanisms absent from their expected documents
- Missing or inconsistent canonical-term candidates, definitions, aliases-to-avoid, or frontmatter `tags` in source pages that would prevent accurate derived catalogs
- Contradictory claims within the bundle or between the bundle and repository evidence
- Claims or citations with no remaining supporting evidence
- Important behavior that cannot be determined from the repository

Build a coverage matrix from discovered repository paths and capabilities to canonical slugs, `owned_paths`, and every applicable knowledge dimension. Record each dimension as covered, missing, partial, contradictory, unknown from evidence, or not applicable with justification; the status belongs in the report matrix, not as boilerplate on anchor pages. Reconcile every material runtime entrypoint against `okf/architecture/runtime.md`, its owning capability flow, and the runtime entrypoint coverage matrix.

Distinguish anchor coverage from reports and catalogs. Treat `okf/index.md`, `okf/ubiquitous-language.md`, and `okf/tags.md` as derived artifacts: do not require them to exist, use earlier copies as authoritative input, or report their staleness here — refinement generates them and validation checks them.

## Question format

For every gap, assign a stable ID when practical and record:

- Type
- Question or missing knowledge
- Why it matters to bundle completeness
- Repository evidence
- Affected or expected OKF documents
- Suggested OKF skill to rerun
- Status (`Open`, `Partially answered`, `Contradictory`, or `Stale`)

## Output

Create or replace `okf/_report/open-questions.md` with YAML metadata using fixed values `type: Knowledge Gap Report`, `area: _report`, `slug: _report/open-questions`, `related: []`, and `document_type: report`. Include the capability, owned-path, semantic-dimension, and runtime-entrypoint coverage summaries, active gaps, contradictions, stale claims, and unresolved evidence limitations.

Do not modify other OKF documents in this skill.
