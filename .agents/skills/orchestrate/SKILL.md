---
name: orchestrate
description: Drive one Plan through intent, implementation, current-state OKF anchoring, proof, and review with bounded repair loops
argument-hint: "<change request|PLAN-id|plan-path>"
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - user
  - model
---

# Orchestrate

Drive exactly one Plan through `intent → implement → anchor → prove → review`. Delegate each phase to its owning skill; never reproduce its analysis.

## Use this skill when

- a natural-language change request should enter the complete lifecycle; or
- an existing Plan should resume from its durable phase state.

Use a phase skill directly when only that phase is wanted.

## Ground rules

- Accept one request, Plan ID, or Plan path; without one, ask and do no phase work.
- Drive one Plan; if `intent` emits several, ask which to drive.
- A newly emitted or semantically revised `draft` stops for human acceptance; never self-approve.
- `plan.yaml` status plus the preceding phase decision are the durable resume evidence; stop on disagreement instead of guessing.
- Preserve `accepted_at` and its matching human decision through every post-draft state.
- Never mutate Git, create claims or locks, weaken tests, or bypass a human review-repair gate.

## Procedure

1. **Resolve.** Invoke `intent` for natural language; for a Plan argument, locate `plan.yaml` and invoke `intent-plan-validation` in validate mode.
2. **Check ownership.** Invoke `intent-plan-validation` in overlap mode; report exact or nested-boundary conflicts before edits.
3. **Route by status.** `draft` → `intent`, then stop for acceptance; `accepted` or `implementing` → `implement`; `anchoring` → `anchor`; `proving` → `prove`; `reviewing` → `review`; `done` → report the completed evidence and stop.
4. **Verify each handoff.** Before the next phase, invoke `intent-plan-validation` in validate mode and require — from `plan.yaml`, never from the phase's chat report — the current status, preserved acceptance evidence, and a decision naming the completed preceding phase. A phase that stops early keeps its status; report its blocker.
5. **Repair prove defects.** On a bounded prove defect, invoke `implement` in repair mode, then resume `anchor → prove`. No review-style approval is needed: prove only reports failure of accepted proof.
6. **Repair review findings.** Stop after the initial review report. Only after the human approves finding IDs or an equally bounded current-change scope, invoke `implement` in repair mode, then run `anchor → prove → review` as a fresh complete round.
7. **Bound convergence.** Prove and review repair passes share one budget. Stop at the first of: three repair passes, the review protocol's round cap, or the same owning surface and defect mechanism surviving two consecutive rounds. Report the unresolved blocker without weakening intent, tests, or evidence.
8. **Finish.** Successful review owns `reviewing → done`. Report the final recommendation, phase decisions, proof status, verification, follow-ups, blocked checks, and limitations.

## Write boundary

None. Each invoked skill writes only within its declared boundary; orchestration never edits implementation, OKF, Plan, or review artifacts.
