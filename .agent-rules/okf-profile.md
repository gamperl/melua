---
description: Producer profile for OKF bundle organization, evidence, metadata, content, ownership, relationships, catalogs, maintenance, and validation.
---

# OKF producer profile

Authoritative producer profile for creating and maintaining an [Open Knowledge Format (OKF) v0.2](https://github.com/GoogleCloudPlatform/knowledge-catalog/blob/3fcbb9f828c2f23d109c855ee403c3a4c81f3a96/okf/SPEC.md) bundle. The upstream specification defines base conformance; this profile adds output, evidence, safety, and quality requirements without prescribing execution order.

## Purpose and location

An OKF bundle is evidence-backed, current-state documentation preserving the capabilities, contracts, architecture, active decisions, and rationale an agent must understand before changing a repository.

- The bundle root is `okf/`; `okf/index.md` is the concise, AI-consumable navigation entry point.
- Concepts are organized by concern and capability, not repository layout.
- Catalogs are derived current reference concepts; reports are current diagnostic concepts living directly under `okf/_report/`.

## Concept roles and placement

`index.md` and `log.md` are reserved filenames at every hierarchy level. They are not concepts and carry no concept metadata. Every other `.md` file is a concept declaring exactly one profile `document_type`:

- `anchor` — durable current-state capability, architecture, infrastructure, or engineering knowledge under an evidence-backed area.
- `catalog` — derived semantic or navigational reference data.
- `report` — current findings, unknowns, contradictions, or validation results.

Placement rules:

- Every report lives directly under `okf/_report/` with `area: _report`, a `_report/<filename>` concept ID and mirrored slug, and `related: []`. No anchor or catalog may live there; no report may live elsewhere.
- `okf/ubiquitous-language.md` and `okf/tags.md` are catalogs; `okf/semantics/decisions-and-rationale.md` is the catalog of genuinely cross-cutting current decisions; `okf/architecture/concept-graph.md` is an anchor.

## Area taxonomy

Use concern-oriented areas rather than mirroring directories, packages, applications, or technical layers.

Default anchor areas:

- `architecture` — system-wide structure, boundaries, runtime topology, and the concept graph.
- `features` — product capabilities and their end-to-end behavior.
- `infrastructure` — data systems, external services, operations, build, delivery, and environments.
- `auth` — authentication, authorization, and security boundaries.
- `shared` — genuinely shared contracts, libraries, schemas, and cross-capability primitives.

Reserved and evidence-backed extensions: `engineering` (repository-wide engineering practices when evidenced as a distinct concern), `semantics` (the decisions catalog), `meta` (root catalogs), `_report` (reports only).

Create another lowercase kebab-case anchor area only when repository evidence establishes a distinct concern that fits no existing area; mere repository layout is not such a distinction.

## Concept metadata contract

Every concept is a UTF-8 Markdown file with a parseable YAML frontmatter block followed by a standard Markdown body:

```yaml
---
type: "<non-empty descriptive OKF concept type>"
title: "<page title>"
description: "<one-sentence current summary>"
area: "<area>"
slug: "<path without okf/ or .md>"
generated: { by: "<actor>", at: "<UTC ISO 8601 datetime of last meaningful change>" }
resource: "<optional canonical URI for the underlying asset>"
related:
  - "<concept ID>"
tags:
  - "<lowercase-kebab-case-tag>"
document_type: "<anchor | report | catalog>"
sources:
  - id: "<stable key cited by body footnotes>"
    resource: "<external URI or scope descriptor>"
    title: "<optional source title>"
owned_paths:
  - "<optional repository-relative path or pattern>"
aliases:
  - "<optional non-canonical name used for matching>"
---
```

Field rules:

- `type` is the required official OKF field: non-empty, descriptive, and self-explanatory, not a registered taxonomy. Consumers MUST tolerate unknown `type` values and MUST NOT reject an otherwise valid concept for an unfamiliar value.
- `title` matches the concept's first H1; additional H1 headings are allowed only for conventional OKF body sections such as `# Schema` or `# Examples`.
- `description` is a non-empty single sentence used by indexes, search, and previews.
- `generated` is the official OKF trust field that replaces the retired `timestamp`: `generated.by` names the producer in the OKF actor convention — `<okf-skill-name>/<agent-or-model-id>` for a skill-driven generation, `human:<id>` for a hand-authored change — and `generated.at` is the UTC ISO 8601 datetime of the last meaningful content or metadata change. A regeneration that changes nothing meaningful leaves `generated` untouched.
- `sources` records external material a concept derives from. Each entry needs a `resource` that is either a resolvable URI or a scope descriptor, carries an `id` whenever the body cites it, and may add `title`, `author`, or `last_modified`. Repository evidence stays in inline citations and is never a `sources` entry.
- This profile writes no `verified`, `status`, or `stale_after`: anchors and catalogs carry only settled current content, so the absent `status` default `stable` is correct; active uncertainty belongs in reports; and freshness is established by the analyzed repository revision, not by a date. A human may add `verified` as a bare mapping or a list; producers preserve it unchanged and never verify their own output. `Attested Computation` concepts are outside this profile.
- `resource`, when present, is a valid URI identifying the underlying asset; omit it when no such asset exists.
- `area` matches the top-level directory under `okf/`, except root catalogs use `meta`.
- The official concept identity is the bundle-relative path without `.md`; `slug` mirrors that ID exactly.
- `related` contains concept IDs only and follows the relationship rules below. Reports always use `related: []`; affected concept IDs belong in report prose.
- `tags` are deduplicated lowercase kebab-case topical keywords.
- `document_type` is a separate role extension restricted to `anchor`, `report`, or `catalog`; it never renames, substitutes for, or supplies the official `type`.
- `owned_paths` is required on a capability page whenever stable implementation ownership is evidenced, optional elsewhere, and must not claim unsupported ownership.
- `aliases` is required on canonical capability or terminology pages, may be empty, and reconciles names only; it is never an identifier.
- Preserve unknown frontmatter keys when round-tripping; consumers and validators MUST NOT reject concepts for unknown keys.

Use lowercase kebab-case filenames and directories, except the reserved `_report` directory. Preserve the profile paths `okf/index.md`, `okf/ubiquitous-language.md`, and `okf/tags.md`.

When moving or renaming a concept, update its mirrored slug, every inbound and outbound link, metadata reference, catalog entry, and index entry in the same change, and verify the old path, concept ID, and slug are no longer referenced.

## Write semantics

Reports, derived catalogs, the root index, and the concept graph are current-state projections: their declared producers may regenerate bodies and known metadata completely while preserving unknown frontmatter keys. Every other existing anchor requires read-modify-write: replace only content within the producer's declared responsibility and preserve unrelated evidence-backed sections and unknown frontmatter keys.

When producer responsibilities overlap within one section, merge current evidence without dropping supported material from another producer. Remove content only when current evidence contradicts it, it duplicates the merged result, or the current-state content contract excludes it. Serialize overlapping writes and complete applicable downstream consistency work after the final update.

## Evidence contract

The current repository is the primary source of truth. Generated OKF documents and historical records never override contradictory current source, configuration, tests, manifests, or authoritative current repository documentation.

- Resolve the repository root with Git when possible; otherwise use the workspace root.
- Inspect tracked source, tests, schemas, manifests, lockfiles, build and deployment definitions, infrastructure, configuration, and repository documentation as relevant.
- Exclude `.git/`, dependency vendors, caches, generated build output, and `okf/` from implementation evidence. A checked-in generated artifact is evidence only when operationally relevant.
- Cite every material repository-backed claim inline with repository-relative references in `path/from/repository:line-range` form; these are evidence references, not Markdown links.
- When claims rely on external material, record each source as a `sources` entry and attribute the claim with a Markdown footnote whose label is that entry's `id`; the label, not the footnote prose, is the join key into `sources`.
- Distinguish direct declarations from supported interpretation. Repeated independent evidence may establish a pattern; an isolated example does not.
- Never infer business intent, architecture, ownership, severity, or rationale from names or authors alone.
- Write `Not detected` or `Unknown from repository evidence` in a current report rather than guessing.

Historical evidence may explain why an active decision exists, but the decision and rationale must be corroborated against the current implementation. Do not turn historical evidence into chronology.

## Safety boundaries

- Never read, reproduce, infer, log, or write secret values. Record only secret names, environment-variable names, secret-manager references, expected source types, defining paths, and consuming components.
- Do not make live cloud, database, queue, production, or external API calls while generating the bundle. Sole exception: bounded read-only issue-tracker retrieval for semantic enrichment when existing session permissions already provide access; never request broader access or mutate tracker state.
- Do not deploy, publish, release, mutate infrastructure, or post, edit, or transition external issues or pull requests.
- Use Git only for read-only evidence inspection. Do not stage, commit, checkout, reset, clean, merge, rebase, push, or otherwise mutate Git state unless the human separately and explicitly requests it.
- A producer may impose stricter write boundaries; those remain authoritative for that operation.

## Current-state content contract

Anchors and catalogs contain only: current implementation state and durable contracts; active decisions; rationale and constraints still true of the current implementation; and evidenced current relationships and behavior. Reports contain only current findings, unknowns, contradictions, and limitations.

Exclude from every generated concept:

- chronology, change history, dated migration narrative, and prior-run comparisons;
- change IDs, pull-request narration, and release history;
- superseded behavior, obsolete terminology, and resolved findings;
- future plans, aspirational architecture, and speculative intent;
- ephemeral working notes and remediation plans;
- implementation transcription an agent can recover directly from code; and
- generated API reference that belongs with its schema or generator.

Retention test: retain a claim only when removing it would make a future agent likely to violate a durable current contract or re-litigate an active decision it cannot reliably recover from repository inspection and verification.

An anchor may use a terse `## Behavior scenarios` section with Given/When/Then wording, only when the scenarios preserve a durable user-visible or workflow-visible contract and pass the retention test. Scenarios are documentation, not executable tests. Do not add scenarios for behavior trivially recoverable from source or verification.

## Uncertainty and reports

Unknown, missing, stale, contradictory, ambiguous, or unsupported knowledge must not appear as settled anchor or catalog prose.

- Route active uncertainty to `okf/_report/open-questions.md` with evidence and affected or expected concept IDs.
- Deduplicate equivalent questions, retain stable IDs while an issue remains active, remove a question as soon as evidence resolves it, and keep no resolution history.
- If a producer has a dedicated report, keep its findings current under that report's specialist schema.
- Reconcile the complete current open-question set after all relevant anchor updates.

## Capability ownership and canonicalization

- Keep one canonical page per product capability, even when its behavior spans frontend, backend, workers, schemas, tests, packages, or applications.
- Identify capability boundaries by behavior, contracts, responsibilities, data, and interactions rather than directory shape.
- Record all evidenced implementation ownership in `owned_paths`; claim team ownership only when explicitly declared.
- Search existing anchors by concept ID, slug, title, canonical term, alias, and `owned_paths` before creating a page.
- Merge aliases and spelling variants into the canonical page; do not create duplicate pages for technical layers, and do not combine unrelated capabilities merely because they share a package or runtime.
- When one interaction coordinates multiple capabilities, identify the composed capabilities while keeping each domain decision and capability-specific flow on its owning page.
- If canonical identity is uncertain, keep the best-evidenced current page and route the active conflict to `open-questions.md` instead of discarding content by guesswork.

## Capability knowledge completeness

An anchor's existence or `owned_paths` mapping alone is not meaningful coverage. Assess every significant capability and cross-cutting concern against these evidence-conditional dimensions:

- purpose, scope, responsibilities, and ownership boundaries;
- current user-visible or system behavior, state transitions, business rules, and material edge cases;
- public and shared interfaces, schemas, events, compatibility requirements, and integration contracts;
- data ownership, persistence semantics, mutation rules, and durable data invariants;
- authentication, authorization, trust boundaries, security controls, privacy constraints, and sensitive-data handling;
- failure behavior, retries, recovery, idempotency, and degraded modes;
- load-bearing product constraints such as design-system, accessibility, and localization behavior;
- operational constraints such as configuration, health, observability, logging, metrics, and alerts;
- implementation ownership and durable verification anchors; and
- active decisions, rationale, and constraints.

The assessment is mandatory; prose and headings are conditional. Include a dimension only when repository evidence establishes it applies and the content passes the retention test. Do not add empty sections, generic recommendations, `Not applicable` boilerplate, or details trivially recoverable from source. Route undeterminable but apparently important dimensions to the current gap report instead of omitting them silently or treating them as settled.

For APIs, schemas, and generated references, preserve durable semantics, invariants, compatibility constraints, and canonical source locations without copying generated reference material. Record representative tests or verification commands only as durable evidence or load-bearing change guardrails; do not transcribe test implementations.

## Relationships, links, and diagrams

Concept IDs are the canonical identifiers; mirrored slugs support metadata, and aliases are only for matching.

- Relationship types are expressed by surrounding prose and standard Markdown body links; `related` metadata supplements those links and never replaces typed prose or encodes direction.
- `Depends on` is a directional implementation, data, runtime, or contract dependency; `Referenced by` is its generated reverse body backlink; `Related concepts` is a symmetric non-dependency association.
- Every anchor or catalog `related` association is bidirectional: if A lists B, B lists A. Reports use no frontmatter relationships.
- Each dependency edge appears once in the concept graph and has its reverse page backlink. Create no duplicate nodes, edges, links, list entries, or reciprocal entries on the same page.
- Co-occurrence or similar names are not relationship evidence.

Use correct relative Markdown links and ensure every target exists. Use Mermaid for every non-trivial dependency, topology, sequence, state machine, or flow when every participant and transition is evidenced; describe and support every node and edge in prose. No decorative or speculative diagrams.

## Ubiquitous language

`okf/ubiquitous-language.md` is the single canonical terminology catalog (`area: meta`, `slug: ubiquitous-language`, `document_type: catalog`) with a three-column table:

| Term | Definition | Aliases to avoid |
| --- | --- | --- |
| **Canonical term** | One sentence defining what the term is. | Comma-separated aliases, or `—`. |

Rules:

- Before authoring or updating anchor prose, inspect this catalog when it exists and use its canonical terms consistently. During a fresh initialization without a catalog, retain evidence-backed term candidates in the relevant anchor prose for later derivation; do not invent a provisional catalog.
- Include only current, domain-significant terms; skip generic programming vocabulary without domain meaning.
- Choose one opinionated canonical term when synonyms exist; define what the term is in one sentence without listing usage sites.
- An alias-to-avoid must not also be a canonical term. Use `—` when no alias exists; never invent one. A code symbol retained for compatibility may be noted parenthetically in the alias column.
- Align anchor and catalog prose with canonical terms, and remove obsolete terms instead of preserving terminology history.

## Tags catalog

`okf/tags.md` is a catalog (`area: meta`, `slug: tags`, `document_type: catalog`) listing every current tag alphabetically with links to each anchor or catalog concept carrying it. Exclude reserved `index.md` and `log.md` files and every report. Remove obsolete mappings and prevent duplicate or incorrect entries. Tags group concepts by topic; they do not replace canonical terminology.

## Decisions catalog

`okf/semantics/decisions-and-rationale.md` contains only genuinely cross-cutting current decisions; capability-local and architecture-local decisions remain on their owning anchors. Each cataloged decision records current context, active decision, enduring rationale, active constraints, still-relevant alternatives, current consequences, affected concept IDs, and current evidence — never decision chronology or superseded alternatives.

## Indexes and logs

`index.md` is reserved at every hierarchy level and is never a concept. The root `okf/index.md` carries exactly one frontmatter key, `okf_version: "0.2"`, which is the only frontmatter OKF permits in an index; every other index and any existing `log.md` has none. No reserved file carries concept metadata. Index bodies group entries under headings, using standard Markdown links and the linked concepts' frontmatter descriptions.

The root index remains concise and concept-first with:

- bundle purpose, analyzed repository revision, and freshness or coverage summary;
- a recommended reading path;
- an Areas section listing every anchor exactly once under its area with title, link, and description;
- a Catalogs section linking every current catalog with its description, without copying catalog tables; and
- a separate Reports section linking every current report present when refinement runs, with its description.

Do not link expected files that do not exist or add claims absent from underlying concepts. `okf/_report/validation-report.md` is generated after refinement and is exempt from index coverage. Refinement may create frontmatter-free directory indexes when they materially improve progressive disclosure. Generated links may be bundle-root or relative; both forms must resolve.

Base consumers MUST tolerate missing indexes and may synthesize navigation by scanning concepts; this profile nevertheless requires and validates its root index as a quality gate.

Regenerate affected index and catalog content whenever:

- a concept or current report is added, removed, moved, or renamed;
- `area`, `slug`, `description`, `tags`, or `related` changes;
- a canonical term, definition, or alias-to-avoid changes; or
- a relationship or page description changes enough to make navigation stale.

This profile generates no `log.md`. An existing log remains a reserved non-concept.

## Maintenance obligations

OKF documentation is maintained with the implementation, not as a one-time snapshot.

- When a change alters behavior, a durable contract, architecture, an active decision, or rationale mapped to an existing anchor, update that anchor in the same change.
- When a change introduces a significant capability, public surface, integration, process, or cross-cutting concern, extend the closest canonical page or create an evidence-backed page.
- When repository evidence contradicts an anchor, update the current-state documentation when in scope; otherwise report the active contradiction.
- Update `generated.by` and `generated.at` on meaningful change, and leave them unchanged when a regeneration produces no meaningful change.
- Apply index and catalog regeneration triggers in the same change; do not defer structural consistency work.
- Non-trivial documentation-only correction is a valid standalone change.

## Profile validation gates

The bundle meets this profile only when validation has checked and reported the current state of all of the following:

1. Every concept is UTF-8 Markdown with parseable metadata satisfying this profile — descriptive `type`, title/H1, description, area, path-mirrored slug, `generated` actor and change time, tags, and an anchor/report/catalog `document_type` — and reserved files obey their separate rules.
2. Capability pages are canonical, capability-oriented, and have complete, non-overlapping evidence-backed `owned_paths` where ownership exists.
3. Every material claim and diagram element has current repository evidence, inline repository citations are valid, and external evidence appears as `sources` entries whose cited entries resolve from body footnote labels.
4. Internal bundle-root and relative links, concept-ID references, heading anchors, dependency backlinks, and bidirectional relationships resolve and are deduplicated.
5. The concept graph contains the current anchor inventory and evidenced relationships without duplicate nodes or edges.
6. The ubiquitous-language and tags catalogs are current and internally consistent; the tags catalog contains no reports or reserved files.
7. The root index declares only `okf_version`, preserves the required body organization and description-based entries, and covers every anchor, catalog, and current report required by this profile.
8. No concept is orphaned from profile index or catalog navigation.
9. Anchors and catalogs contain no history, speculation, unresolved uncertainty, or future plans; reports contain no resolved or prior-run history; this profile generated no `log.md`.
10. Required profile content is substantive, and bundle claims contradict neither each other nor current repository evidence.
11. Every significant capability and cross-cutting concern has evidence-conditional coverage of its applicable knowledge dimensions, every material runtime entrypoint is reconciled to a documented flow or current gap, and a path mapping alone is never treated as complete coverage.

Unknown official `type` values and unknown extension keys are not profile defects by themselves. The validation report is exempt from its own orphan, index, tag-catalog, and reverse-relationship coverage; it uses `related: []` and is the validation producer's only writable output. Validation findings do not make the bundle pass; unresolved defects remain explicit.
