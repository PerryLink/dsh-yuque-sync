# dsh-yuque-sync Market Listing (English)

## What Problem It Solves

Generic Yuque sync scripts often overwrite teammates' concurrent edits during push and strip Yuque table-of-contents (TOC) hierarchy and Lake block metadata during Markdown round-trips. `dsh-yuque-sync` maintains a local-first mirror with `toc.json` and `<!-- yuque-lake: ... -->` annotations, supports instant offline full-text search, and enforces a `base_sha256` optimistic lock with token-bucket rate limiting on push.

## Core Tools

| Tool | Risk Level | Description |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Local Write | Pulls Yuque docs into a local mirror while preserving TOC, Lake comments, and conflict detection |
| `yuque_search_local` | R0 Local Read-Only | Performs instant offline full-text search across the local Markdown mirror |
| `yuque_diff_changes` | R0 Local Read-Only | Compares `base_sha256` baselines to list modified local docs and pending `.conflict.md` files |
| `yuque_push_guarded` | R2 Guarded Write | Pushes updates with `base_sha256` optimistic-lock and token-bucket checks; blocks overwrites on divergence |
| `yuque_resolve_conflict` | R1 Local Write | Resolves `.conflict.md` via `keep_local`, `accept_remote`, or `custom_content` and refreshes baseline hashes |

## First Prompt to Try

> Pull the team Yuque knowledge base into `./yuque-mirror/`, search locally offline for documents mentioning "release policy", and check if there are any unsynced local edits or conflict files.

## Security & Privacy Boundaries

- **Execution Isolation**: `Plugin Local-Only Mirror + Keyseam Ref` — mirror indexing, diffing, and 3-way conflict resolution execute locally with atomic writes; remote Yuque tokens are managed via `dsh-keyseam`.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — matched document snippets enter the host LLM context according to the host's model endpoint.
- **Safety Guardrails**: Never force-pushes over diverged remote revisions and exposes no remote document deletion tool.

## Compatibility & Install

- DSH `>=0.4.0-rc.1 <0.5.0-0` · Node.js `^24.22.3 || >=26.13.1` · Zero native deps · Zero-Config
- Install: `dsh plugin --profile <name> add dsh-yuque-sync`
