---
name: okf-specialist-infrastructure
description: Document repository-evidenced data stores, queues, caches, cloud resources, secrets, external APIs, and storage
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

# OKF Infrastructure

Follow the [OKF producer profile](../../../.agent-rules/okf-profile.md).

Document infrastructure dependencies and resources represented in the repository.

## Analyze

- Databases and persistence services
- Queues, brokers, streams, and messaging infrastructure
- Caches
- Cloud resources and infrastructure-as-code
- Secret and credential sources, inventoried per the profile safety boundaries
- External APIs and third-party services
- Object, file, block, or other storage

Inspect infrastructure definitions, deployment descriptors, manifests, connection setup, adapters, environment templates, local development configuration, tests, and operational documentation. Distinguish local, test, staging, and production evidence. Identify consumers and configuration sources. Link each resource to its consuming capabilities rather than treating repository location as capability ownership.

## Output

Maintain `okf/infrastructure/` as follows, using `area: infrastructure` and `document_type: anchor` in every generated page:

- Always create or replace this skill's content in `okf/infrastructure/overview.md` under the profile write semantics, with `type: Infrastructure Overview`, the resource inventory, topology, environment distinctions, links, and active infrastructure decisions and rationale.
- Create or update one focused kebab-case page per evidenced infrastructure category or substantial resource when a separate page improves clarity, changing only infrastructure content under the profile write semantics. Do not claim a fixed path declared by another specialist. Set each focused page's `type` to an evidenced, self-explanatory resource kind such as `Database`, `Queue`, `Cache`, `Cloud Resource`, `External Service`, or `Storage`, not a generic internal role.
- Do not create empty category pages or document absent categories in anchor prose.
- Remove a resource only when evidence conclusively shows it is no longer current, after verifying references and updating links. If removal is not safely evidenced, leave it in place without adding a historical `No longer detected` marker.

For every resource, document its purpose, technology, defining files, consuming capabilities, configuration, environments, dependencies, operational behavior, active decisions, and evidenced rationale.
