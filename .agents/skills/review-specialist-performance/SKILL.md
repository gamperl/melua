---
name: review-specialist-performance
description: Conditionally review changed implementation for credible scalability, latency, contention, and resource-exhaustion defects
subagent: true
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - model
---

# Review performance and operations

Follow the [review workflow protocol](../../../.agent-rules/review-workflows.md). Review only credible production-impacting performance and operational behavior.

## Activation

Invoke this specialist when the change affects data access, remote calls, loops over variable input, batching, pagination, caching, serialization, queues, concurrency, resource lifecycle, startup, scheduled work, or documented hot paths. Otherwise return `not_applicable` with the reason; do not manufacture performance work.

## Review

Inspect for:

- repeated database or remote calls, including N+1 patterns;
- unbounded collections, queries, queues, retries, recursion, concurrency, or input processing;
- missing batching, pagination, limits, backpressure, timeouts, or cancellation where scale requires them;
- material complexity, allocation, serialization, or payload regressions on reachable paths;
- resource leaks, contention, deadlocks, cache invalidation, and stampedes; and
- operational failure modes under realistic repository-evidenced load.

Do not report micro-optimizations or assume arbitrary scale. Tie each finding to documented constraints, data shape, call frequency, or a credible unbounded path.

## Falsification

Read complete loops and resource scopes, trace call frequency and batching, search for caps and cleanup, and inspect data-store or API behavior. Consider lazy evaluation, framework batching, indexes, caches, and upstream limits before retaining a claim. Use existing benchmarks or safe focused measurements when available; never invent performance numbers.

## Output

Return the protocol's specialist report with `PRF-###` finding IDs, the activation rationale, and relevant contract-mapping contributions.
