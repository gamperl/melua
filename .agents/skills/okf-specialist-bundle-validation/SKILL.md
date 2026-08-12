---
name: okf-specialist-bundle-validation
description: Validate OKF capabilities, metadata, ownership, links, catalogs, current-state content, and navigation without repairing them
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

# OKF Bundle Validation

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Perform a read-only quality review of the complete `okf/` bundle and report defects. Do not repair, normalize, rename, or otherwise modify repository or OKF files. The sole writable output is `okf/_report/validation-report.md`.

## Bundled validator

Run the validator bundled in this skill's `scripts/` directory from the repository root before manual validation — `node <this-skill-directory>/scripts/validate-bundle.mjs . --json`, resolving the script path against this skill's own directory. It is a dependency-free, read-only baseline covering concept metadata, role and report placement, title/H1 alignment, slug and area identity, relationship sections and reciprocity, local Markdown link resolution, reserved-file frontmatter, root-index coverage, required catalogs, and tag mappings.

Interpret every script finding under this skill's severity rules and include confirmed defects in the validation report. Do not repair findings. The script does not assess evidence quality, capability canonicalization, knowledge dimensions, decision rationale, terminology meaning, current-state prose, external citations, or runtime completeness; perform those checks manually. A zero script exit does not by itself make the bundle pass. Record script counts and manual-check counts separately enough that the report remains reproducible.

## Checks

Verify base OKF conformance and every requirement of the producer profile, as summarized by its eleven validation gates: concept metadata and reserved files; canonical capabilities and `owned_paths`; evidence and provenance; links and relationships; the concept graph; the terminology and tags catalogs; the root index; orphan concepts; current-state content; substance and internal consistency; and knowledge-dimension and runtime-entrypoint coverage.

Validation methods:

- Check skill-specific required sections and fixed metadata values against each producer's declared output contract.
- Use the gap report's justified coverage matrix when checking conditional knowledge dimensions; do not require empty headings or `Not applicable` prose.
- Check external provenance for `sources` entries whose `resource` is a syntactically valid URI or an explicit scope descriptor and whose body footnote labels resolve to a declared `sources[].id`; do not require live network availability.
- Verify decision and rationale claims against current implementation evidence, cross-cutting decisions in the decisions catalog, and local decisions on their owning pages only.

## Severity

- `Error`: a confirmed failure of one of the three base gates or a mandatory profile rule. A profile error does not change the separately reported base result.
- `Warning`: a likely quality problem, stale or incomplete coverage, or recommended improvement for which evidence is insufficient to establish a mandatory-rule failure.
- `Information`: passed checks, scope limitations, statistics, exemptions, and absent optional metadata or navigation that is not a defect.

Omission of an applicable knowledge dimension is an `Error` when current repository evidence directly establishes the missing durable knowledge and a `Warning` when applicability or expected content remains uncertain.

Missing directory indexes, broken links, missing optional fields, unknown `type` values, and unknown additional keys do not fail base conformance. A human-added `verified` entry in either the bare-mapping or list form, and an absent trust, lifecycle, or provenance family, are never profile defects. Missing directory indexes are not profile defects; unresolved internal links and a missing root index remain profile defects. Report unknown types or keys or an absent optional `resource` only as `Information` when useful to explain scope or interoperability.

Exclude `okf/_report/validation-report.md` itself from orphan, index, tag-catalog, and reverse-relationship coverage because it is generated after refinement.

## Output

Create or replace only `okf/_report/validation-report.md` with:

1. YAML metadata with fixed values `type: Validation Report`, `area: _report`, `slug: _report/validation-report`, `related: []`, and `document_type: report`
2. Validation scope and methods
3. Summary counts by severity and check
4. Findings grouped as `Error`, `Warning`, or `Information`
5. For each issue: stable ID when practical, check type, affected file and line, evidence, and suggested responsible OKF skill
6. Capability, `owned_paths`, semantic-dimension, and runtime-entrypoint coverage statistics
7. Metadata, relationship, provenance, decision-corroboration, language, tag, index, and current-state statistics
8. Checks that passed

If no issues are found, produce a passing report with zero counts and the checks performed. Report issues only; do not change any file to make validation pass.
