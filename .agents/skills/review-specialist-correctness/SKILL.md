---
name: review-specialist-correctness
description: Independently review changed implementation for provable logic, state, error-handling, compatibility, and data-integrity defects
subagent: true
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - model
---

# Review correctness and reliability

Follow the [review workflow protocol](../../../.agent-rules/review-workflows.md). Review only correctness and reliability.

## Review

Trace changed behavior through its immediate callers, consumers, state transitions, and error paths. Prioritize:

- conditional, boundary, nullability, type, coercion, and return-value errors;
- invalid state transitions, partial updates, ordering mistakes, and lost errors;
- exception, retry, timeout, cancellation, cleanup, and async or concurrency behavior;
- data integrity, transactional boundaries, idempotency, and migration compatibility;
- serialization, schema, API, and public-contract compatibility;
- resource lifecycle and failure behavior; and
- contradictions between implementation and executable tests.

Repository conventions are evidence when they encode a correctness contract; formatting preferences are not.

## Falsification

For every candidate, read the full function or component and relevant guards, callers, tests, schemas, and configuration. Search for validation or handling elsewhere before claiming it is absent. Run only safe, trusted, focused checks that materially test the hypothesis; do not duplicate the verification surface owned by `review-specialist-testing`. Retain a finding only with a credible execution path and concrete consequence; raise questions when runtime facts cannot be established.

## Output

Return the protocol's specialist report with `COR-###` finding IDs and relevant contract-mapping contributions.
