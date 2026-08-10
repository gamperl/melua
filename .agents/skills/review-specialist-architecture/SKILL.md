---
name: review-specialist-architecture
description: Independently review changed implementation for ownership, dependency, compatibility, abstraction, and current-change maintainability defects
subagent: true
allowed-tools:
  - read
  - grep
  - glob
  - exec
triggers:
  - model
---

# Review architecture and maintainability

Follow the [review workflow protocol](../../../.agent-rules/review-workflows.md). Review architecture, ownership, and structural quality of the current change.

## Review

- Verify behavior resides at its authoritative capability, layer, or integration boundary.
- Trace dependency direction, public interfaces, cross-module coupling, shared mutable state, and cycles affected by the change.
- Check compatibility of APIs, schemas, events, exports, migrations, and extension points.
- Identify duplicated policy, abstraction leakage, wrapper recreation, misplaced decisions, or centralization that makes the current behavior incorrect or unsafe.
- Check whether implementation, tests, configuration, and documentation remain cohesive with the declared owner boundary.
- Ask what could be simpler now that the actual change is known, distinguishing necessary current-change cleanup from speculative future optimization.

Repository architecture and convention documents are authoritative. Generic design principles are not findings unless tied to a concrete repository contract or credible impact.

## Falsification

Inspect imports, exports, callers, consumers, analogous implementations, and documented ownership. Search for an existing supported extension point or owner before claiming a new abstraction is misplaced. Challenge whether a proposed structural change is required for current correctness, safety, or maintainability. Classify a structural issue as `current-change` only when the implementation should not ship in its present form; classify non-required simplifications as `follow-up`, normally `Advisory`.

## Output

Return the protocol's specialist report with `ARC-###` finding IDs, relevant contract-mapping contributions, and at most five ranked follow-up simplifications expressed as `Advisory` findings deduplicated with the rest.
