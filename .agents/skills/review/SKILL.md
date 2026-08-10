---
name: review
description: Orchestrate independent implementation review, stop for human-gated repairs, and finalize a reviewed Plan
argument-hint: "[intent-id|intent-path] [--base <branch>] [paths...]"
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

# Review an implementation

Follow the [review workflow protocol](../../../.agent-rules/review-workflows.md). Specialists own observation, the critic owns adjudication and the recommendation, and `implement` owns every repair.

## Use this skill when

- reviewing code, tests, configuration, migrations, or documentation from an intent artifact;
- reviewing the complete current branch diff without an intent artifact; or
- running a fresh round after implement, anchor, and prove completed approved repairs.

Do not use it to validate an OKF bundle or implement findings.

## Procedure

1. **Resolve scope.** Select intent-backed mode when an intent resolves, otherwise branch-diff mode. An intent-backed review runs in lifecycle mode only when the intent is an intent/v1 Plan that `intent-plan-validation` (validate mode) confirms at `status: reviewing` with preserved acceptance evidence and a prove certification decision; at any other status, report the mismatch and review intent-backed without lifecycle finalization. Resolve repository, base, head, working tree, untracked files, and path restrictions without mutating Git.
2. **Build the immutable scope packet** per the protocol. Run deterministic preflight once; discover and classify trusted verification without executing it.
3. **Invoke specialists** with the same packet. `review-specialist-testing` alone executes one deduplicated trusted verification surface for the round; it must not separately rerun an authored target already covered by an equivalent verification command.
4. **Validate handoffs** including one correction pass and the state-drift check, preserving valid reports verbatim.
5. **Invoke `review-critic`** with packet, preflight, exact reports, and verification, fulfilling at most one bounded targeted rerun per specialist.
6. **Render and stop.** Render the critic result from `resources/report-template.md`. For findings, stop for human selection; do not edit files or invoke implement without explicit approval.
7. **Delegate approved repairs.** Return approved current-change finding IDs and minimum fix directions as a bounded implement handoff. Orchestration invokes `implement`, then `anchor`, `prove`, and a fresh complete review round. Review never applies repairs itself.
8. **Finalize lifecycle mode.** On `ready` or `ready_with_followups`, append an agent decision beginning `review: <recommendation>` naming the round ID, set `status: done`, bump `updated_at`, and invoke `intent-plan-validation` in sync mode. Branch-diff mode remains chat-only.

## Write boundary

Read-only while reviewing and awaiting repair approval. In intent-backed lifecycle mode, successful finalization may write only the Plan's `status`, `implementation.decisions[]`, and `updated_at`, plus regenerated `summary.md`. Never edit implementation, tests, OKF, acceptance evidence, claims, locks, or Git state.
