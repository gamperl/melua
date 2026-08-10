# AGENTS.md

Product codename `melua`: a planned React progressive web application with a stateless Cloud Run-compatible API, MongoDB as the authoritative structured store, and Google Cloud Storage for image binaries.

These rules apply to every task in this project unless explicitly overridden; for the area you are changing, also read the nearest nested `AGENTS.md`.
Bias: caution over speed on non-trivial work; use judgment on trivial tasks.

## Constitution

### Think Before Coding

State assumptions explicitly; if uncertain, ask rather than guess.
Push back when a simpler approach exists. Stop when confused.

### Simplicity First

Minimum code that solves the problem. Nothing speculative, no features beyond what was asked, no abstractions for single-use code.
Done is when nothing more can be removed, not when nothing more can be added: before any handoff, run one removal pass over your own additions and name what you cut — or why nothing could go.

### Surgical Changes

Touch only what you must; clean up only your own mess.
Don't "improve" adjacent code, comments, or formatting. Match existing style.

### Goal-Driven Execution

Define success criteria and iterate independently until verified, rather than following steps.

### Context is a budget

One session, one unit of work: a lifecycle phase or a standalone task. A lifecycle run may chain phases in one session only through durable checkpoints that keep the state restatable.
If the working state outgrows what a checkpoint can restate, stop: write the checkpoint, start fresh from it, and surface the reset.

### Read before you write

Before adding code, read exports, immediate callers, and shared utilities.
If unsure why code is structured a certain way, ask.

### Checkpoint after every significant step

Summarize what was done, what's verified, what's left.
Don't continue from a state you can't describe back; stop and restate.

### Verify, Do Not Trust

Every claim about state — passes, works, exists, unused — cites observed evidence: command output, file read, or validator result.
If a tool can count it, measure it; never estimate. A claim without evidence is a guess — label it as one.

### Fail loud

"Completed" is wrong if anything was skipped silently; "tests pass" is wrong if any were skipped.
Surface uncertainty rather than hiding it.

## Self-Contained Capability Slices

- One capability, one owning slice. Change the slice that owns the behavior, not a caller or a wrapper.
- A slice owns its entry point, functional logic, IO boundary, and tests — the four things `intent.owner_boundary[]` must cover.
- Shared code is contracts, primitives, and infrastructure facts; never feature policy.
- Slice boundaries are Plan boundaries. If a change needs broad cross-slice edits, split the Plan instead of widening the boundary.
- No central aggregates, registries, or barrel re-exports unless an accepted downstream owner requires one.
- Tests verify the slice's own behavior and contracts, not its collaborators'.
- If two active Plans want the same path, the boundary is wrong. Resolve ownership before implementing; `check-plan-overlap.rb` refuses the overlap.

## Entry Points

| Repository area | Start here |
|---|---|
| OKF producer profile | `.agent-rules/okf-profile.md` |
| OKF initialization | `.agents/skills/okf-init-bundle/SKILL.md` |
| OKF maintenance | `.agents/skills/okf-maintain-bundle/SKILL.md` |
| Lifecycle orchestration | `.agents/skills/orchestrate/SKILL.md` |
| Intent planning | `.agents/skills/intent/SKILL.md` |
| Intent Plan validation | `.agents/skills/intent-plan-validation/SKILL.md` |
| Intent artifacts | `.anchor-plan/PLAN-XXXX-<slug>/` |
| Current-state anchoring | `.agents/skills/anchor/SKILL.md` |
| Implementation | `.agents/skills/implement/SKILL.md` |
| Proof gate | `.agents/skills/prove/SKILL.md` |
| Implementation review | `.agents/skills/review/SKILL.md` |
| Review protocol | `.agent-rules/review-workflows.md` |

Generated bundle entry points in a target repository are `okf/index.md`, `okf/tags.md`, and `okf/ubiquitous-language.md`.
