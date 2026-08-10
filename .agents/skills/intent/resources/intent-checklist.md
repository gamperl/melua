# Intent rejection checklist

Reject the draft until every applicable item holds.

## Outcome and scope

- The goal states an observable outcome, not an implementation technique.
- Included scope is explicit and at least one non-goal states what will not change.
- The capability owner boundary is backed by repository evidence and checked against existing Plans.
- A reuse disposition decision names the existing owner being extended or the surfaces searched that own nothing.
- Unrelated capabilities or separately owned shared infrastructure are split; cohesive contracts are not split by arbitrary counts.
- Every scope item, constraint, invariant, and criterion is load-bearing: removing it would change the outcome, proof, or risk. Anything that would not is removed.

## Constraints and context

- Material stack, version, convention, compatibility, security, privacy, performance, and operational constraints are stated with sources.
- No unavailable dependency, unsupported pattern, or unsafe verification command is assumed.
- Invariants and risk responses are testable EARS statements, not aspirations.

## Behavior and failure

- Every durable behavior has a Three Amigos pass — business outcome, observable behavior, owner or proof seam — and Given/When/Then context, event, and expected result.
- Every acceptance criterion is bounded, binary, focused, and independently provable.
- At least one criterion or edge case covers an error path; at least one edge case covers an empty, permission, limit, or boundary condition.
- Permission, data-integrity, payment, privacy, migration, and compatibility paths are covered wherever material.

## Examples and signal

- Canonical input/output or before/after examples remove behavioral ambiguity, or a concrete reason states why examples add no signal.
- Critical requirements are reinforced across outcome, constraint or invariant, scenario, proof, and example where useful.
- Detail is proportional to complexity; nothing exists only to add length.

## Proof and authority

- Every acceptance criterion and edge case references a proof, and every proof covers only known criteria or edge cases.
- Verification commands come from trusted repository configuration or explicit human direction and are safe and bounded.
- IDs are unique, Plan-scoped, and linked bidirectionally.
- No contradictory requirements or unresolved implementation-affecting assumptions remain.
- `plan.yaml` is canonical; `summary.md` is regenerated and checked against it.
- The Plan is authoritative over implementation after human acceptance.
- A new or semantically revised Plan is left at `draft` for the human to approve or revise; accepted Plans carry explicit acceptance evidence, and semantic revision clears it and requires reapproval.
- Decisions are append-only; no claim file, lock, or self-approval mechanism exists.
