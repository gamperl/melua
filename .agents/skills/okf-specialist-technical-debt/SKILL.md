---
name: okf-specialist-technical-debt
description: Inventory evidenced TODOs, FIXMEs, deprecated APIs, duplication, workarounds, and temporary implementations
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

# OKF Technical Debt

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Search the repository for concrete technical-debt evidence without modifying implementation files.

## Bundled debt scan

Run the scanner bundled in this skill's `scripts/` directory from the repository root as the initial bounded scan — `node <this-skill-directory>/scripts/scan-debt.mjs . --json`, resolving the script path against this skill's own directory. It reads tracked files only and inventories explicit debt markers, deprecated references, `any` usage, `console.*` calls, bypass/workaround language, disabled-safeguard indicators, and tracked test files.

Treat script matches as candidates, not findings. Read the surrounding source, discard examples and false positives, group broad counts without inflating the finding count, and follow the evidence hierarchy below. The script does not detect semantic duplication, runtime stubs, removed safeguards without textual markers, or debt evidenced only by dependency metadata and Git history; continue the manual search for those categories. Include the script's scanned-file and candidate counts in scan limitations so the report is reproducible.

## Search categories

- `TODO` and `FIXME` markers, plus equivalent explicit debt markers such as `HACK`, `XXX`, or `TEMPORARY`
- Deprecated API declarations or usage supported by source, dependency metadata, compiler configuration, or migration notes
- Substantial duplicated code with equivalent behavior, not superficial textual similarity
- Explicit workarounds, compatibility shims, bypasses, and disabled safeguards
- Temporary, stubbed, placeholder, or incomplete implementations

Distinguish actionable debt from examples, test fixtures, historical changelog entries, and ordinary future-feature notes. Do not assign severity, business impact, ownership, or remediation effort without evidence.

## Record format

Give each finding a stable ID derived from category and primary location when practical. Include:

- Category and concise summary
- Status (`Open` or `Unverified`)
- Repository evidence, with the verbatim marker or a concise evidence description
- Evidenced impact or constraint
- Related concepts or systems
- Confidence and any verification needed

Deduplicate references to the same issue, preserve its stable ID while it remains current, and remove it when it is no longer evidenced.

## Output

Create or replace `okf/_report/technical-debt.md` with YAML metadata using fixed values `type: Technical Debt Report`, `area: _report`, `slug: _report/technical-debt`, `related: []`, and `document_type: report`, followed by current scan scope, summary counts by category, findings, and scan limitations.

Do not fix findings as part of this skill.
