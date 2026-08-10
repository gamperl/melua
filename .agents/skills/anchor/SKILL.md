---
name: anchor
description: Reconcile an implemented Plan with the repository's current-state OKF bundle, close downstream consistency, validate it, and hand off to prove
argument-hint: "<PLAN-id|plan-path>"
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

# Anchor

Maintain the minimum current-state OKF slice after implementation and before proof. This skill specializes `okf-maintain-bundle` for one Plan; selected OKF specialists remain authoritative for analysis and OKF writes.

## Use this skill when

- a Plan is `anchoring` after implementation or implementation repair; or
- orchestration resumes an interrupted anchoring phase.

Do not use it before implementation, to describe future intent, or to initialize a missing or materially incomplete bundle.

## Ground rules

- Repository evidence after implementation is authoritative; the accepted Plan identifies the intended capability and owner boundary but is not evidence that behavior exists.
- Extend canonical OKF owners; never create speculative, historical, or near-duplicate concepts.
- Delegate specialist methods and downstream consistency work rather than reproducing them.
- A no-op is valid only after inspecting the affected evidence and candidate owners.
- Never modify production code, tests, acceptance evidence, Git state, claims, or locks.

## Procedure

1. **Resolve and validate.** Locate the Plan, invoke `intent-plan-validation` in validate mode, and require `status: anchoring`, preserved acceptance evidence, and an `implement: complete` decision from initial or repair execution.
2. **Verify the bundle.** Require `okf/index.md`, `okf/tags.md`, and `okf/ubiquitous-language.md` plus a materially usable anchor set. If missing or materially incomplete, stop and route to `okf-init-bundle`; do not initialize it here. Only when the human explicitly declines initialization, append a `source: human` decision beginning `anchor: waived` recording that choice, set `status: proving`, bump `updated_at`, invoke `intent-plan-validation` in sync mode, and stop.
3. **Identify the slice.** Compare the accepted goal, scope, decisions, changed owner boundary, tests, and current implementation with existing OKF concepts by title, term, alias, relationship, and `owned_paths`.
4. **Invoke `okf-maintain-bundle`.** Scope it to the minimum affected concepts and reports. It selects the authoritative specialist skills and preserves unrelated evidence-backed content.
5. **Close consistency.** Require relationship building when concepts or relationships changed, gap detection when coverage or uncertainty changed, refinement when catalogs or navigation changed, and bundle validation last. Do not silently repair validation findings outside their owning specialist.
6. **Record the handoff.** If validation succeeds, append an agent decision beginning `anchor: complete` naming the invoked specialist contracts and summarizing the changed OKF surface within the decision length limit, or beginning `anchor: no-op` stating the evidenced no-op; list every changed file in the chat report, not the decision. Set `status: proving`, bump `updated_at`, invoke `intent-plan-validation` in sync mode, and stop.
7. **Report.** State evidence inspected, OKF files changed, specialists invoked, checks run, no-op rationale when applicable, and unresolved findings.

If any phase fails, retain `status: anchoring` and report the blocker so orchestration can resume safely.

## Write boundary

Selected OKF specialists own their declared `okf/` writes. Anchor may write only the Plan's `status`, `implementation.decisions[]`, and `updated_at`, plus regenerated `summary.md`. Never write application source, tests, acceptance fields, claims, locks, or Git state.
