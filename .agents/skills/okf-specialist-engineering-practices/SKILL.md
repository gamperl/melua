---
name: okf-specialist-engineering-practices
description: Extract evidenced coding, design, testing, architecture, and review practices from the repository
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

# OKF Engineering Practices

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Extract engineering practices that are explicitly documented, mechanically enforced, or consistently demonstrated in the repository.

## Evidence hierarchy

1. Enforced configuration and automation: linters, formatters, compilers, test runners, CI gates, hooks, and policy files
2. Explicit repository guidance: contribution guides, architecture decision records, templates, and engineering documentation
3. Repeated implementation patterns across independent modules
4. Isolated examples, which must not be described as conventions

## Extract

- Coding and naming conventions
- Recurring implementation and design patterns
- Explicit architecture principles and dependency rules
- Testing organization, levels, naming, fixtures, mocks, coverage, and execution conventions
- Review and ownership practices evidenced by templates, `CODEOWNERS`, required checks, or repository documentation

Label each practice `Enforced`, `Documented`, `Observed`, or `Isolated`. An `Observed` pattern requires verification in multiple independent locations with representative evidence. Record conflicts and exceptions rather than flattening them into a false convention, and identify whether each practice is repository-wide, area-specific, or capability-specific.

Do not add generic industry recommendations, infer review culture from commit authors, or describe missing tooling as an intentional practice.

## Output

When at least one qualifying practice is evidenced, create or replace this skill's content in `okf/engineering/practices.md` under the profile write semantics, with:

1. YAML metadata with fixed values `type: Engineering Practices`, `area: engineering`, `slug: engineering/practices`, and `document_type: anchor`
2. Evidence model
3. Scope by repository, area, and capability
4. Coding conventions, implementation and design patterns, architecture principles, testing conventions, review and ownership practices, and conflicts and exceptions — each only when evidenced
5. Active engineering decisions and rationale when evidenced

Do not create an empty or placeholder page when no qualifying practice is evidenced. If an existing page has no remaining qualifying practice, remove it only when current evidence conclusively invalidates every documented practice and update all references; otherwise preserve it and report the uncertainty. Keep factual extraction separate from improvement suggestions.
