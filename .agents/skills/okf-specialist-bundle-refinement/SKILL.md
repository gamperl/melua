---
name: okf-specialist-bundle-refinement
description: Normalize OKF metadata, capability areas, links, relationships, terminology, catalogs, and the primary index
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

# OKF Bundle Refinement

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Normalize the generated `okf/` bundle without changing the meaning of evidence-backed claims.

## Bundled scripts

Run the scripts bundled in this skill's `scripts/` directory from the repository root before deriving catalogs and the root index, resolving each script path against this skill's own directory:

- `node <this-skill-directory>/scripts/concept-inventory.mjs . --json` produces the current concept inventory, including role, area, slug, title, description, tags, relationships, ownership, and aliases. Use this inventory as the mechanical coverage baseline for index and catalog generation, but verify malformed or ambiguous metadata directly in the source concept before editing.
- `node <this-skill-directory>/scripts/render-tags.mjs .` renders the complete alphabetical body for `okf/tags.md` from current anchor and catalog metadata. The script excludes reports and reserved files and includes every catalog, including the tags catalog itself, as required by the profile. Preserve the catalog's required metadata and introductory prose, then replace its generated tag sections with this output.

The scripts are dependency-free, read-only helpers. Do not replace repository evidence review, terminology reconciliation, profile normalization, or unknown-frontmatter preservation with script output. Run both scripts again after refinement and compare their output with the final catalogs and index.

## Normalize

1. Metadata and placement: enforce the profile metadata contract on every concept, preserving unknown frontmatter keys.
2. Titles: normalize each concept's first H1 to its metadata title and a consistent style, preserving additional H1 headings only for conventional OKF body sections such as `# Schema` or `# Examples`.
3. Areas: normalize area selection to the profile taxonomy.
4. Content: remove material excluded by the profile content contract.
5. Capability pages: reconcile boundaries and `owned_paths` under the profile canonicalization contract.
6. Paths and placement: preserve the fixed profile paths; relocate misplaced reports and update their metadata, links, and inbound references in the same run under the profile move rules.
7. Links and relationships: resolve both bundle-root links beginning with `/` and relative links; normalize link syntax, evidence references, metadata associations, and body backlinks without changing concept-graph nodes, edges, or relationship semantics.
8. Terminology: choose one canonical domain term, define it in one sentence, collect aliases-to-avoid, and update anchor prose consistently under the profile terminology rules.
9. Structure: remove duplicate headings and relationships without changing unique evidence-backed meaning.
10. Reserved files: generate no `log.md`; preserve any existing reserved log as a non-concept without concept normalization.

## Catalogs

- Create or replace `okf/ubiquitous-language.md` with `type: Terminology Catalog` and the profile's catalog metadata and table format.
- Create or replace `okf/tags.md` with `type: Tag Catalog` and the profile's catalog metadata and inclusion rules.

## Index

Create or replace the root `okf/index.md`, whose only frontmatter key is the profile's `okf_version`, with the content and coverage the profile requires, listing every `document_type: anchor` concept exactly once under its area and sourcing all entries from concept descriptions. Apply the profile regeneration triggers.

After editing, rerun both bundled scripts and recheck bundle-root and relative links, metadata, reserved-file treatment, catalog entries, and index coverage. Do not finish while the rendered tag body or concept inventory disagrees with the derived catalogs or root index.
