---
name: okf-specialist-semantic-enrichment
description: Enrich current-state OKF decisions and rationale with evidence from history, ADRs, issues, design records, and the implementation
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

# OKF Semantic Enrichment

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Capture the rationale for decisions that remain active in the current system, using historical and design evidence without turning the OKF bundle into a change history.

## Evidence sources

- Git commit history, commit messages, diffs, tags, and targeted blame
- Architecture decision records and request-for-comment documents
- Design documents, migration notes, changelogs, and release notes
- Issue or pull-request references stored in the repository or Git history
- Bounded read-only issue-tracker evidence, only within the profile safety boundaries; continue with repository evidence when unavailable

Use bounded, reproducible history queries and verify every extracted decision against current source, configuration, tests, or authoritative current documentation.

## Extraction rules

1. Identify current decisions, motivations, constraints, and still-relevant alternatives or consequences.
2. Separate `Explicit rationale` from `Strongly supported interpretation`; never present weak inference as fact.
3. Corroborate rationale with current implementation evidence and multiple sources when possible. A terse commit message may establish that a change occurred, but not that its rationale remains current.

## Output

Create or replace `okf/semantics/decisions-and-rationale.md` with:

1. YAML metadata with fixed values `type: Decision Catalog`, `area: semantics`, `slug: semantics/decisions-and-rationale`, and `document_type: catalog`
2. One section per genuinely cross-cutting current decision containing current context, active decision, rationale, active constraints, still-relevant alternatives, current consequences, affected slugs, and current evidence
3. A decision-to-capability relationship table or Mermaid graph when relationships are non-trivial

For capability and architecture pages with supported decisions, maintain one `## Decisions and rationale` section containing the current decision, concise rationale, and evidence, preserving all other page content. Do not manufacture rationale when evidence is insufficient.
