# Review report — <intent ID or branch>

## Management summary

<One problem-focused sentence stating the recommendation and highest-impact reason.>

## Scope

| Field | Value |
|---|---|
| Mode | intent-backed / branch-diff |
| Intent | <ID/path or inferred statement> |
| Base | <ref> |
| Head | <ref> |
| Change surface | <count and concise paths/areas> |
| Restrictions | <none or explicit paths> |
| Limitations | <none or concise list> |

## Reviewer coverage

| Reviewer | Status | Scope or skip reason |
|---|---|---|
| review-specialist-context | completed / failed | <summary> |
| review-specialist-correctness | completed / failed | <summary> |
| review-specialist-security | completed / failed | <summary> |
| review-specialist-architecture | completed / failed | <summary> |
| review-specialist-testing | completed / failed | <summary> |
| review-specialist-performance | completed / failed / not_applicable | <summary or reason> |
| review-critic | completed / failed | <summary> |

## Deterministic checks

| Check | Status | Evidence |
|---|---|---|
| `<exact safe command, or command ID and sanitized command>` | pass / fail / blocked / not_run | <concise result> |

## Human decision queue

| ID | Severity | Impact | Disposition | Available action |
|---|---|---|---|---|
| <finding ID> | Critical / Major / Minor / Advisory | <one sentence> | current-change / follow-up | approve repair / move to follow-up / dismiss with rationale / request evidence |

List blocked commands below this table with the specific approval or context needed. State `No decision required` when there are no findings or blocked commands.

## Findings

Render retained findings in severity order. Omit this section when there are none.

### <ID> — <short title>

- **Severity:** Critical / Major / Minor / Advisory
- **Evidence:** confirmed / supported
- **Reviewer:** <skill>
- **Location:** `path:line-range`
- **Contract:** <intent item, repository rule, or inferred claim>
- **Issue:** <falsifiable hypothesis>
- **Evidence and falsification:** <what was checked and result>
- **Counterargument:** <strongest rejected or limiting explanation>
- **Impact:** <concrete consequence>
- **Minimum fix:** <direction only>
- **Disposition:** current-change / follow-up

## Unresolved questions

Render every inconclusive item with its source, missing evidence, and the decision needed. Omit when empty.

## Contract assessment

In intent-backed mode, render one row per available contract item — never collapse multiple scenarios, invariants, edge cases, tests, or commands into one row, and omit categories absent from the artifact rather than inventing content:

| Contract item | Status | Evidence |
|---|---|---|
| Goal or outcome: <text> | met / not_met / unclear | <implementation or test citation> |
| Owner boundary: <path or capability> | preserved / violated / unclear | <diff evidence> |
| Invariant: <ID or text> | met / not_met / unclear | <citation> |
| Risk and response: <ID or text> | addressed / unaddressed / contradicted / unclear | <citation> |
| Scenario: <ID or text> | covered / uncovered / contradicted / unclear | <test and implementation evidence> |
| Acceptance criterion: <ID or text> | met / not_met / unclear | <citation> |
| Edge case: <ID or text> | covered / uncovered / contradicted / unclear | <citation> |
| Test case: <ID or path> | pass / fail / missing / deferred / blocked / not_run | <execution result> |
| Verification: <command or check> | pass / fail / blocked / not_run | <execution result> |
| Out-of-scope constraint: <text> | preserved / violated / unclear | <diff evidence> |
| Approved decision or deviation: <ID or text> | honored / violated / unclear | <implementation or decision evidence> |

In branch-diff mode, replace the table with:

| Inferred change claim | Status | Evidence |
|---|---|---|
| <claim> | supported / contradicted / unclear | <citation or check> |

## Verification

| Command or check | Status | Evidence |
|---|---|---|
| `<exact safe command, or command ID and sanitized command>` | pass / fail / blocked / not_run | <result and relevant output> |

Never say all checks passed if a required check was skipped, blocked, or not run.

## Recommendation

**<ready / ready_with_followups / changes_requested / inconclusive>** — <one-sentence gate rationale>.

## Approved repairs and convergence

Include only on repair rounds: approved finding IDs, files changed, verification rerun, round number, repeated blockers, and convergence status.
