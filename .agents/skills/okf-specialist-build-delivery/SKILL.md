---
name: okf-specialist-build-delivery
description: Document repository-evidenced build pipelines, CI/CD, releases, environments, and deployment processes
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

# OKF Build and Delivery

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Document how repository content is built, verified, released, configured by environment, and deployed.

## Analyze

- Local and automated build entrypoints
- Build stages, generated artifacts, and package outputs
- CI workflows, triggers, jobs, gates, and required checks
- CD workflows and promotion paths
- Release versioning, tagging, changelog, packaging, and publication
- Named environments and evidenced configuration differences
- Deployment process, tooling, targets, rollback, and post-deployment checks

Inspect scripts, manifests, lockfiles, CI definitions, release configuration, deployment files, infrastructure code, and operational documentation. Trace referenced scripts rather than documenting only the top-level workflow. Distinguish repository-configured commands from ecosystem conventions, and identify the capabilities or runtimes affected by each pipeline. Build or test execution is not required to document the pipeline.

## Output

Create or replace this skill's content in `okf/infrastructure/delivery.md` under the profile write semantics, with:

1. YAML metadata with fixed values `type: Build and Delivery`, `area: infrastructure`, `slug: infrastructure/delivery`, and `document_type: anchor`
2. Toolchain and prerequisites
3. Local build flow
4. Build artifacts
5. CI pipeline
6. Quality and security gates
7. Capability and runtime deployment matrix
8. Release process
9. Environments and promotion
10. Deployment process
11. Rollback and recovery
12. Active delivery decisions and rationale when evidenced

Use changelogs and release notes only as supporting evidence for a process that remains current; do not copy release or migration history.
