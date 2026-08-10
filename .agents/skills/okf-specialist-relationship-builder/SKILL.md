---
name: okf-specialist-relationship-builder
description: Build a canonical capability graph and add deduplicated relationships and backlinks to every OKF anchor page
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

# OKF Relationship Builder

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Read every non-reserved Markdown concept under `okf/`, reconcile canonical slugs and capability identities, and construct evidence-backed relationships among anchor pages. Exclude every `index.md` and `log.md` by filename at every hierarchy level before interpreting metadata, exclude concepts with `document_type: report`, and do not infer dependency-graph nodes or edges for catalogs. Include existing catalogs when auditing `related` metadata reciprocity because the producer profile permits anchor-to-catalog associations.

If multiple pages appear to describe the same capability or concept, use the best-evidenced canonical slug in the graph without discarding page content. Preserve all page content outside relationship sections and frontmatter relationship fields.

## Bundled relationship audit

Run the audit bundled in this skill's `scripts/` directory from the repository root before editing — `node <this-skill-directory>/scripts/audit-relationships.mjs . --json`, resolving the script path against this skill's own directory — to establish the current anchor count, missing relationship sections, missing targets, and non-reciprocal `related` metadata. The script is a dependency-free structural audit; it does not infer edges or prove relationship evidence.

After completing anchor and concept-graph updates, rerun the audit. Resolve every structural error within this skill's write boundary before finishing. If an error depends on an uncertain canonical identity or evidence outside this skill's responsibility, preserve the supported relationship state and surface the blocker instead of inventing an edge.

## Anchor page updates

Ensure every anchor page with evidenced relationships has a single `## Relationships` section with these subsections:

- `### Depends on`
- `### Referenced by`
- `### Related concepts`

Each entry must use a standard Markdown body link to the target anchor page and prose that states the evidence or relationship reason and preserves the subsection's semantics. Use `None evidenced` for empty subsections.

## Graph output

Create or replace `okf/architecture/concept-graph.md` with:

1. YAML metadata with fixed values `type: Concept Graph`, `area: architecture`, `slug: architecture/concept-graph`, and `document_type: anchor`
2. Relationship definitions
3. A canonical capability and concept inventory by area and slug
4. A dependency-edge table with source, relation, target, and repository evidence
5. A Mermaid dependency graph using unique node IDs
6. A related-concept table or graph
7. Active relationship decisions and rationale when evidenced
