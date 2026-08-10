---
name: intent-plan-validation
description: Validate an intent/v1 Plan, synchronize its generated summary after authorized edits, and check active owner-boundary overlap using the repository scripts
argument-hint: "<PLAN-id|plan-path> [validate|sync|overlap] [--include-drafts]"
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - user
  - model
---

# Intent Plan Validation

Validate one `.anchor-plan/PLAN-XXXX-<slug>/plan.yaml` with this skill's bundled scripts. This skill owns only mechanical artifact checks; the invoking lifecycle skill retains status gates, acceptance rules, semantic review, and write ownership. Never infer lifecycle readiness or phase completion from script success.

## Use this skill when

- creating, accepting, resuming, or transitioning an intent Plan;
- checking whether `summary.md` matches canonical `plan.yaml`; or
- checking owner-boundary overlap before planning or implementation work.

Do not use it to author or semantically revise a Plan, approve intent, change lifecycle state, certify implementation proof, or repair validation failures outside the invoking skill's write boundary.

## Authoritative references

- `AGENTS.md`
- `.agents/skills/intent/SKILL.md`
- `.agents/skills/intent/resources/plan-template.yaml`

## Modes

Run the bundled scripts from the repository root, resolving `<this-skill-directory>` against this skill's own directory, instead of crafting one-off validators or renderers.

**Validate** (default, read-only) — validate canonical YAML, then check that the generated summary is current:

```sh
ruby <this-skill-directory>/scripts/validate-plan-yaml.rb <plan-path>
ruby <this-skill-directory>/scripts/render-plan-summary.rb <plan-path> --check
```

**Sync** (only after an authorized Plan edit; writes only that Plan's generated `summary.md`) — regenerate the summary, then validate as above:

```sh
ruby <this-skill-directory>/scripts/render-plan-summary.rb <plan-path>
ruby <this-skill-directory>/scripts/validate-plan-yaml.rb <plan-path>
ruby <this-skill-directory>/scripts/render-plan-summary.rb <plan-path> --check
```

**Overlap** (read-only) — check exact owner-boundary overlap. Add `--include-drafts` while creating or semantically revising intent; otherwise compare active post-draft Plans:

```sh
ruby <this-skill-directory>/scripts/check-plan-overlap.rb <plan-path> [--include-drafts]
```

The script detects only identical entries, so also compare nested and enclosing owner-boundary paths manually. Treat findings as blockers for the owning lifecycle skill or human to resolve; never rewrite boundaries here.

## Procedure

1. Resolve the argument to exactly one `.anchor-plan/PLAN-XXXX-<slug>/plan.yaml`; stop if it is missing or ambiguous.
2. Read `plan.yaml` and the current `summary.md` when present, then run one mode.
3. Stop on every script error or stale summary. Report the Plan path, mode, commands, exit results, overlap advisories, and limitations.

## Output

- A pass/fail result for canonical Plan structure and generated-summary currency.
- Exact-overlap results plus the disclosed manual nested-boundary assessment.
- A synchronized `summary.md` in sync mode only. Nothing else changes: not `plan.yaml`, lifecycle state, acceptance evidence, implementation, tests, OKF content, claims, locks, or Git state.
