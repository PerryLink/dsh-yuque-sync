<div align="center">

# dsh-yuque-sync

**Local-first Yuque mirror with TOC/Lake metadata preservation and base_sha256 optimistic-lock conflict protection for DSH 0.4.x**

DSH 0.4.x · v0.1.2 · Local-First Mirror + Keyseam Ref · Zero-Config

[简体中文](README.md) · **English** · [繁體中文](README-zh-TW.md) · [日本語](README-ja.md) · [한국어](README-ko.md) · [हिन्दी](README-hi.md) · [Español](README-es.md) · [Português](README-pt.md) · [Français](README-fr.md) · [Deutsch](README-de.md) · [Русский](README-ru.md)

</div>

`dsh-yuque-sync` (Cordis ID: `perrylink-yuque-sync`) maintains a local-first Yuque knowledge base mirror that preserves `toc.json` hierarchy and `<!-- yuque-lake: ... -->` block metadata for instant offline search. On push, it enforces a `base_sha256` optimistic lock and token-bucket rate limiter, blocking blind overwrites on divergence and generating `.conflict.md` for controlled 3-way resolution.

## Key Features

- **Preserves TOC & Lake Metadata**: Writes `toc.json` ordering and Lake HTML comments on pull so Markdown round-trips never drop structure.
- **Optimistic-Lock Push Guard**: Verifies `base_sha256` against the remote revision and returns `conflict_blocked` with a `.conflict.md` file instead of overwriting concurrent edits.
- **Controlled 3-Way Conflict Resolution**: Supports `keep_local`, `accept_remote`, and `custom_content`, refreshing baseline hashes and cleaning up conflict files atomically.
- **Persistent Token-Bucket Rate Limiter**: Uses atomic `.tmp → rename` updates and persists rate-limit state to avoid Yuque 429 throttling.

## Tools Overview

| Tool | Risk Level | Description |
| --- | --- | --- |
| `yuque_pull_mirror` | R1 Local Write | Pulls Yuque docs into a local mirror while preserving TOC, Lake comments, and conflict detection |
| `yuque_search_local` | R0 Local Read-Only | Runs instant offline full-text search across the local Markdown mirror |
| `yuque_diff_changes` | R0 Local Read-Only | Compares `base_sha256` baselines to list modified local docs and pending `.conflict.md` files |
| `yuque_push_guarded` | R2 Guarded Write | Pushes updates with `base_sha256` optimistic-lock and rate-limit checks; blocks overwrites on divergence |
| `yuque_resolve_conflict` | R1 Local Write | Resolves `.conflict.md` conflicts and refreshes baseline hashes |

## Quick Install

Requirements: DSH `>=0.4.0-rc.1 <0.5.0-0`, Node.js `^24.22.3 || >=26.13.1`.

```bash
dsh plugin --profile <name> add dsh-yuque-sync
```

## Configuration

This plugin is zero-config and works out of the box without plugin-level config keys. Manage remote Yuque API tokens via `dsh-keyseam` credential handles.

## Security & Data Boundaries

- **Execution Isolation**: `Plugin Local-Only Mirror + Keyseam Ref` — mirror search, diffing, and 3-way conflict resolution execute locally with atomic writes; external tokens are managed via `dsh-keyseam`.
- **End-to-End Data Boundary**: `Egress: Unknown (Host-Managed)` — matched document snippets enter the host LLM context according to the host's model endpoint.
- **Safety Guardrails**: Never force-pushes over diverged remote revisions and exposes no remote document deletion tool.

## Documentation & License

- Market Listing (ZH): [docs/MARKET-zh.md](docs/MARKET-zh.md)
- Market Listing (EN): [docs/MARKET-en.md](docs/MARKET-en.md)
- Screenshot Storyboard: [docs/SCREENSHOT-STORYBOARD.md](docs/SCREENSHOT-STORYBOARD.md)
- License: [LICENSE](LICENSE)
