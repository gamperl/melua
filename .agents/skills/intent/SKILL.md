---
name: intent
description: Turn a non-trivial change request into a human-approved, execution-ready Plan with outcomes, scope, constraints, examples, testable behavior, edge cases, and proof before implementation
argument-hint: "<change request|PLAN-id|plan-path>"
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

# Intent

Create or refine an execution-ready Plan under `.anchor-plan/PLAN-XXXX-<slug>/`. `plan.yaml` is the canonical contract consumed by the lifecycle skills and intent-backed review; `summary.md` is its generated human-readable view. The lifecycle is `draft → accepted → implementing → anchoring → proving → reviewing → done`.

## Use this skill when

- a non-trivial change needs its assumptions closed before implementation;
- authorization, payments, privacy, migrations, or data integrity are involved; or
- an existing Plan needs clarification or revision.

## Do not use this skill when

- a trivial, low-risk change can be stated inline and proved by one focused check;
- implementation should execute an already accepted, unchanged Plan;
- the request is only implementation review; or
- another active Plan already owns the capability — supply it as the target instead.

## Ground rules

- Repository evidence is authoritative for current state; the human is authoritative for desired behavior. Inspect evidence before asking: applicable guidance, relevant OKF pages, prospective owners, immediate callers, shared utilities, tests, and trusted verification configuration. When evidence answers a question, cite it instead of asking.
- Describe outcomes, not implementation. Record implementation constraints only when genuinely required.
- Never fill an implementation-affecting gap silently. Ask one dependency-ordered question at a time with a recommended answer and rationale; combine two questions only when they are tightly coupled and one recommendation resolves both.
- Give each durable behavior a Three Amigos pass: business outcome, observable Given/When/Then behavior, and implementation owner or proof seam.
- Persist only decisions that affect outcome, scope, constraints, behavior, risk, proof, or Plan lifecycle.
- Preserve cohesive contracts regardless of length. Split unrelated capabilities or separately owned shared infrastructure; never split on numeric thresholds. If proposed siblings would substantially duplicate their owner boundaries, keep one Plan and record the cohesion decision.

## Procedure

1. **Resolve the target.** Scan `.anchor-plan/`. Update a Plan that already covers the capability rather than creating a duplicate; otherwise assign the next monotonic four-digit `PLAN-XXXX` ID.
2. **Inspect before clarifying.** Establish current behavior, the capability owner boundary, repository conventions, supported stack and versions, known limits, tests, and safe verification commands.
3. **Close material gaps.** Resolve missing or contradictory assumptions affecting outcomes, scope, non-goals, constraints, compatibility, permissions, failure behavior, examples, proof, or change-surface cohesion. Keep unresolved implementation-affecting questions in chat; do not emit while any remain.
4. **State the foundation.** Capture `intent.problem`, an outcome-led `intent.goal`, optional one-sentence `intent.outcome`, `intent.scope[]`, at least one `intent.out_of_scope[]`, and a minimal capability-scoped `intent.owner_boundary[]` covering entry point, functional owner, IO boundary, and tests where applicable. Record the capability's reuse disposition — the existing owner being extended, or the surfaces searched that own nothing — as one agent decision in `implementation.decisions[]`.
5. **State constraints and risks.** Record repository-sourced or human-approved constraints with sources, EARS-shaped invariants, and concrete risks with EARS-shaped responses. Cover stack, compatibility, performance, security, privacy, and operational limits only where material.
6. **Specify observable behavior.** Write user stories with Given/When/Then scenarios; give each scenario binary EARS acceptance criteria, proof references, and EARS edge cases. Across the Plan, include an error path and an empty, permission, limit, or boundary case.
7. **Add examples.** Provide canonical input/output or before/after examples when they remove ambiguity; otherwise state the concrete reason in `spec.examples_not_applicable`. Never add decorative examples.
8. **Plan proof.** Map every criterion and edge case bidirectionally to a test case or bounded manual proof; sharpen or remove any criterion without bounded proof. Give every test case a planned `proof.target` path following the repository's test conventions — the `implement` skill updates it to the created path. Leave every `test_cases[].red_evidence` and `note` as `null` — the `implement` and `prove` skills own those fields. Record trusted verification commands with provenance; exclude commands that deploy, publish, access shared production data, require secrets, or have unclear effects.
9. **Run the rejection checklist** in `resources/intent-checklist.md`, checking contradictions as well as omissions.
10. **Emit and validate.** Create `plan.yaml` from `resources/plan-template.yaml` with `doc_type: plan`, `schema_version: intent/v1`, UTC `updated_at`, and `complexity: high_risk` when authorization, payments, privacy, migrations, or data integrity are involved, otherwise `standard`. Invoke `intent-plan-validation` in sync mode, then in overlap mode with `--include-drafts`; fix every error, resolve same-capability overlap by updating the existing Plan, surface other overlaps for human resolution, and report the manual nested-boundary assessment before calling the Plan ready.
11. **Stop for approval.** Emit at `status: draft` with `accepted_at: null`; report paths, validation, assumptions, overlap advisories, and limitations; ask the human to approve or revise. Only explicit human approval sets `status: accepted` and `accepted_at`. Record the approval in `implementation.decisions[]` as a `source: human` decision whose `date` equals `accepted_at` and whose summary states the approval, then invoke `intent-plan-validation` in sync mode and stop without implementing.

## Maintaining an existing Plan

1. Read and validate `plan.yaml` and `summary.md` before editing; identify the current status.
2. Changes to intent, scope, constraints, invariants, risks, behavior, examples, proof, or owner boundary are semantic. The implementation-owned fields are not: lifecycle `status`, `test_cases[].proof.target` path updates, `red_evidence`, `note`, test-case `status`, `decisions[]`, and `updated_at` are written by lifecycle skills within their own write boundaries without reapproval. Before applying a semantic change to any post-draft Plan, set `status: draft`, clear `accepted_at`, append a decision explaining why renewed approval is required, and stop for fresh approval after validation.
3. Only a generated-summary formatting or spelling fix that changes no meaning may preserve acceptance. Treat any ambiguity as semantic.
4. Keep `implementation.decisions[]` append-only with decision summaries of at most 200 characters; never edit or remove a decision.
5. Regenerate the whole summary from current YAML per `resources/summary-template.md`; never patch generated summary content.

## Write boundary

Write only the target Plan's `plan.yaml` and generated `summary.md` — before acceptance, and after it under the reapproval rules above. Never write implementation code, claim files, or locks; never mutate Git; never self-approve a Plan.
