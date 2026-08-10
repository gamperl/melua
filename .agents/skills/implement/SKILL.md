---
name: implement
description: Execute an accepted Plan or bounded prove/review repair with behavior-first tests, then hand off to current-state OKF anchoring
argument-hint: "<PLAN-id|plan-path> [approved repair scope]"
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

# Implement

Execute one accepted Plan story by story, or apply a bounded repair returned by `prove` or explicitly approved from `review`. Initial work authors tests red before production code; successful work hands off to `anchor`.

## Use this skill when

- a Plan is `accepted` or `implementing` and ready for initial execution;
- `prove` returned a bounded defect; or
- the human approved specific review finding IDs or an equally bounded current-change repair.

Do not use it for planning, OKF anchoring, proof certification, review observation, unapproved review findings, or a `draft`/`done` Plan.

## Ground rules

- **Author, never certify.** Write tests and production code; `prove` alone promotes test cases.
- **Red before green for initial behavior.** Derive tests from scenarios, criteria, edge cases, and invariants; observe failure because behavior is absent and record `red_evidence` before production edits.
- **Inspection and manual proofs.** Do not manufacture red evidence. Record the bounded check and why red/green is inapplicable in `note`.
- **Bounded repair.** Change only lines traceable to the prove defect or human-approved review finding. Never repair follow-ups or broaden scope.
- Never weaken tests. A wrong contract returns to `intent`; a needed out-of-boundary change requires reapproval.
- Never mutate Git, claims, locks, or acceptance evidence.

## Procedure

1. **Resolve and validate.** Locate the Plan, invoke `intent-plan-validation` in validate and overlap modes, preserve acceptance evidence, and record the owner boundary.
2. **Verify mode.** Initial mode requires `accepted` or `implementing`. Prove repair requires `proving` plus a bounded prove handoff. Review repair requires `reviewing` plus explicit human approval of bounded findings. Refuse every other state or unbounded repair.
3. **Enter implementation.** Set `status: implementing`, append a decision naming initial or repair mode and any finding IDs, bump `updated_at`, and invoke `intent-plan-validation` in sync mode.
4. **Load context and checkpoint.** Read guidance, relevant OKF pages, every boundary entry, callers, shared utilities, and nearest tests. In chat, restate the goal or repair, scenario-to-file map, existing patterns, and any ambiguity before edits. Before creating a new module, helper, or policy, cite the OKF owner or shared utility consulted — or the search that found none — instead of authoring a duplicate.
5. **Gate initial execution.** In initial mode, stop after the checkpoint and wait for the human to review the restatement and continue from the console; never proceed on silence, and revise the checkpoint before edits when the human corrects it. On confirmation, append a `source: human` decision recording the approved checkpoint, bump `updated_at`, and invoke `intent-plan-validation` in sync mode. Repair modes proceed without this gate.
6. **Initial execution.** In story order, author the cheapest sufficient tests, observe valid red, record it, implement minimum-sufficient green, run focused tests plus relevant build/typecheck, and append one decision per completed story. For manual or inspection cases, perform and record the bounded check in `note`.
7. **Repair execution.** Reproduce the bounded defect, add or preserve regression coverage where the accepted contract requires it, apply the minimum fix, run affected tests and checks, and append a decision mapping files to the prove defect or approved review IDs.
8. **Stop on risk.** Keep `status: implementing` when a failure cannot be resolved without weakening a test, violating an invariant, or changing semantic scope. Report the blocker visibly.
9. **Subtract, then hand off.** When all in-scope work is green, run one removal pass over this execution's additions — dead code, unused imports, leftover scaffolding — and rerun affected tests after any cut. Append `implement: complete, ready for anchor`, set `status: anchoring`, bump `updated_at`, invoke `intent-plan-validation` in sync mode, and report tests, checks, what the removal pass cut or why nothing could go, and change metrics: files touched, net lines added and removed, new files, new public surfaces, and new dependencies. Orchestration invokes `anchor` next.

## Write boundary

Production and test files within `intent.owner_boundary[]` plus new files belonging there; the Plan's `status`, `test_cases[].proof.target`, `red_evidence`, `note`, `implementation.decisions[]`, and `updated_at`; and regenerated `summary.md`. Never test-case status, acceptance fields, claims, locks, or Git state.
