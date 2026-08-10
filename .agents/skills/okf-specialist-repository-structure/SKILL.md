---
name: okf-specialist-repository-structure
description: Document the repository's physical directories, modules, libraries, packages, and evidenced ownership boundaries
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

# OKF Repository Structure

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Document the physical organization of the repository: what exists and where it is located. Do not infer logical architecture in this skill.

## Method

1. Inspect the complete tracked tree.
2. Read `okf/_report/project-inventory.md` when present, but verify all relevant claims against the repository.
3. Identify:
   - Top-level directories and their evidenced purpose
   - Modules and module roots, libraries, packages, and workspaces
   - Source, test, generated, documentation, tooling, and infrastructure areas
   - Ownership boundaries evidenced by `CODEOWNERS`, maintainer files, package metadata, workspace configuration, or explicit documentation; state when ownership is not declared
   - How physical paths map to candidate capability-oriented areas, slugs, and `owned_paths` from project discovery
4. Keep physical boundaries distinct from capability ownership: a capability may span multiple packages or applications, and one package may contain multiple capabilities.

## Output

Create or replace `okf/_report/repository-structure.md` with:

1. YAML metadata with fixed values `type: Repository Structure`, `area: _report`, `slug: _report/repository-structure`, `related: []`, and `document_type: report`
2. A curated repository tree showing meaningful paths without listing every file
3. A directory map with path, physical role, and evidence
4. Module boundaries
5. Libraries and packages
6. Workspace or package nesting
7. Source and test layout
8. Declared ownership boundaries
9. Candidate capability-to-path map with proposed area, slug, and `owned_paths`
10. Structural conventions
11. Unknown or ambiguous boundaries

Keep physical boundaries separate from business contexts, runtime topology, and dependency interpretation. Link to the project inventory in the report body when it exists.
