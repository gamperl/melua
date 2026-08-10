# Plan summary render contract

`plan.yaml` is canonical. Generate the entire sibling `summary.md` from current YAML with the renderer bundled in the `intent-plan-validation` skill, run from the repository root:

```sh
ruby .agents/skills/intent-plan-validation/scripts/render-plan-summary.rb <plan.yaml>
```

Never patch generated summary content. Verify synchronization with the same command plus `--check`.

## Render order

1. Plan ID and title
2. Status, complexity, updated timestamp, and accepted timestamp when accepted
3. Optional one-sentence outcome callout (`intent.outcome`, otherwise the first sentence of `intent.goal`)
4. Outcome
5. Scope and owner boundary
6. Constraints, invariants, risks, and responses
7. User stories, scenarios, criteria, edge cases, and proof IDs
8. Canonical examples or the reason examples are inapplicable
9. Proof plan and verification commands
10. Append-only decisions

Drop optional empty sections rather than rendering placeholder prose. Preserve the YAML ordering of arrays.
