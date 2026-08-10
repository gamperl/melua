---
name: prove
description: Certify fail-proof and mapped proof targets for an anchored Plan, promote proven cases, and hand off to independent review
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

# Prove

Certify that each mapped proof can fail and currently passes, then promote Plan test cases `planned → covered`. Broad contract assessment, test-quality review, and the trusted verification surface belong exclusively to `review`.

## Use this skill when

- `anchor` hands off a Plan at `status: proving`; or
- orchestration resumes an interrupted proof phase.

Do not author production code or tests, assess the implementation broadly, run `implementation.verification[]`, or review implementation quality.

## Ground rules

- **Certify, never author.** The only test edit is a tautology guard cycle: falsify, observe failure, restore byte-identical, observe green.
- **Tautology guard is mandatory.** A test case without fail-proof is not promoted.
- **Mapped targets only.** Execute each unique test-type `proof.target`; do not run builds, lint, typecheck, broad suites, or verification commands reserved for review.
- Perform bounded manual and inspection proofs exactly as planned and record their outcome in `note`.
- Never repair. Return a bounded defect handoff to orchestration; implementation belongs to `implement`.
- Never mutate Git, claims, locks, acceptance evidence, or OKF content.

## Procedure

1. **Resolve and validate.** Locate the Plan, invoke `intent-plan-validation` in validate mode, and require `status: proving`, preserved acceptance evidence, and an anchor completion, evidenced no-op, or human anchor-waiver decision.
2. **Check proof artifacts.** Mechanically require every test case to name an existing target, or a bounded manual/inspection target. Rely on the validator for bidirectional criterion mapping; do not repeat review's semantic contract assessment.
3. **Apply tautology guards.** For every test-type case with `red_evidence: null`, run the guard cycle and record the failure observation in `red_evidence`. Stop if the target cannot fail or cannot be restored byte-identical.
4. **Execute mapped proof once.** Deduplicate identical test targets, execute each once, and disclose skips. Perform each manual/inspection check and record its result. Do not execute `implementation.verification[]`.
5. **On defect.** Retain `status: proving` and return a bounded handoff naming the failed target, observed failure, covered IDs, and minimum repair direction. Orchestration invokes `implement` automatically and counts the repair pass.
6. **Promote and hand off.** Set successful cases to `covered`; set genuinely unprovable cases to `deferred` with a note. Append `prove: certified, N covered / M deferred`, set `status: reviewing`, bump `updated_at`, invoke `intent-plan-validation` in sync mode, and report mapped proof results. Orchestration invokes `review` next.

## Write boundary

Test files only during byte-identical guard cycles; the Plan's `status`, `test_cases[].status`, `red_evidence`, `note`, `implementation.decisions[]`, and `updated_at`; and regenerated `summary.md`. Never production code, acceptance fields, verification configuration, claims, locks, OKF, or Git state.
