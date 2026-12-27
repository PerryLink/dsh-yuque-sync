# dsh-yuque-sync

[简体中文](README.md) | English

> Bidirectional Yuque knowledge-base mirror with local full-text search, 3-way diffing, conflict resolution, and confirm-gated push (`perrylink-yuque-sync`).

<!-- automd:compat -->
- **DSH Compatibility**: `>=0.4.0-rc.1 <0.5.0-0`
- **Node.js**: `>=24.9.0 <25 || >=26.13.1`
- **Data Flow**: Local Markdown mirror + optional Yuque API sync; remote pushes require explicit diff review and confirmation
- **License**: Apache-2.0
<!-- /automd:compat -->

## Overview

`dsh-yuque-sync` bridges Yuque (语雀) knowledge bases with local Markdown workflows in DeepSeek Harness. Pull a clean local mirror for instant offline search and editing, compute exact 3-way diffs before pushing, resolve concurrent edits safely, and never overwrite teammates' cloud revisions by accident.

## Quick Start

Install the plugin in DeepSeek Harness:

```bash
dsh plugin add dsh-yuque-sync
```

Or configure it in `cordis.patch.yml`:

```yaml
plugins:
  perrylink-yuque-sync:
    mirrorDir: ~/.dsh/yuque-mirror
    requireConfirmOnPush: true
```

**First prompt to try**:

> Pull our team handbook repo into the local mirror, search all docs mentioning "deployment checklist", show the diff for my local edits, and prepare a guarded push plan.

## Core Capabilities

- **Local Mirror Pull**: Syncs Yuque docs, metadata, and revision hashes into structured local Markdown (`yuque_pull_mirror`).
- **Instant Local Search**: Searches mirrored titles, headings, and body content offline (`yuque_search_local`).
- **Deterministic Change Diffing**: Compares local edits against the last-synced base and remote head (`yuque_diff_changes`).
- **Confirm-Gated Push**: Enforces dry-run diff previews and explicit confirmation before updating remote docs (`yuque_push_guarded`).
- **Explicit Conflict Resolution**: Helps resolve divergent local vs remote edits without silent overwrites (`yuque_resolve_conflict`).

## How It Works

1. Sync docs locally with `yuque_pull_mirror`.
2. Search (`yuque_search_local`) and edit Markdown locally.
3. Inspect exact changes (`yuque_diff_changes`), resolve any conflicts (`yuque_resolve_conflict`), and run a confirm-gated push (`yuque_push_guarded`).

## Tools

| Tool | Purpose | Side Effects |
| --- | --- | --- |
| `yuque_pull_mirror` | Pull or refresh a local Markdown mirror of Yuque documents | Writes local mirror |
| `yuque_search_local` | Full-text search across locally mirrored Yuque documents | Read-only |
| `yuque_diff_changes` | Compute line-level diffs and detect remote version drift | Read-only |
| `yuque_push_guarded` | Preview (`dryRun`) or execute a confirm-gated push to Yuque | Confirm-gated remote write |
| `yuque_resolve_conflict` | Record conflict resolution choice (keep local, keep remote, or merged) | Updates local mirror state |

## Configuration

| Option | Type | Default | Description |
| --- | --- | --- | --- |
| `mirrorDir` | `string` | `~/.dsh/yuque-mirror` | Local directory for mirrored Markdown docs and sync state |
| `requireConfirmOnPush` | `boolean` | `true` | Block remote pushes unless explicitly confirmed against the current diff hash |

## Security & Privacy Boundaries

- **Anti-Overwrite Guard**: Tracks base revision hashes so stale local edits cannot silently clobber newer cloud edits.
- **Token Safety**: Store Yuque personal tokens in `dsh-keyseam` or environment variables; never commit tokens into mirrored repos.

## Compatibility

Tested against DeepSeek Harness `0.4.0-rc.1`, `@deepseek-ai/cordis` `4.2.x`, and Node.js `24.9+`.

## FAQ

**Can I use `yuque_search_local` and `yuque_diff_changes` offline?**
Yes. Once pulled, search, editing, and local diffing work completely offline.

## Ecosystem

Part of the **PerryLink DSH Plugin Ecosystem**. Pairs with `dsh-hitl-form`, `dsh-keyseam`, `dsh-read-inbox`, and `dsh-action-ledger`.

## Development & License

```bash
pnpm install
pnpm run check
```

Licensed under the **Apache-2.0** License.

<!-- automd:footer -->
