import { defineTool } from '@deepseek-ai/dsh-tools'
import {
  diffMirrorChanges,
  pullYuqueMirror,
  pushYuqueGuarded,
  resolveYuqueConflict,
  searchLocalMirror,
} from '../core/engine.js'

const MAX_OUTPUT_BYTES = 7800

function boundedJson(payload: unknown): string {
  const text = JSON.stringify(payload, null, 2)
  if (Buffer.byteLength(text, 'utf8') <= MAX_OUTPUT_BYTES) return text
  return `${text.slice(0, MAX_OUTPUT_BYTES - 80)}\n... [truncated to <=8KB]`
}

function text(value: string): { type: 'text'; text: string }[] {
  return [{ type: 'text', text: value }]
}

export function createYuqueSyncTools() {
  const pullTool = defineTool({
    name: 'yuque_pull_mirror',
    description:
      'Pull Yuque documents into a local-first mirror preserving TOC order and Lake metadata comments while respecting token-bucket rate limits.',
    parameters: {
      mirrorDir: { type: 'string', required: true, description: 'Local mirror directory' },
      namespace: { type: 'string', required: true },
      remoteDocs: {
        type: 'array',
        required: true,
        items: {
          type: 'object',
          additionalProperties: false,
          properties: {
            slug: { type: 'string', required: true },
            title: { type: 'string', required: true },
            parentSlug: { type: 'string' },
            order: { type: 'integer' },
            lakeMeta: { type: 'object', additionalProperties: true, description: 'Lake metadata string map' },
            body: { type: 'string', required: true },
            updatedAt: { type: 'string', required: true },
          },
        },
      },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      const remoteDocs = args.remoteDocs.map((d) => ({
        ...d,
        lakeMeta: d.lakeMeta as Record<string, string> | undefined,
      }))
      return boundedJson(pullYuqueMirror({ ...args, remoteDocs }))
    },
  })

  const searchTool = defineTool({
    name: 'yuque_search_local',
    description: 'Search across the local Yuque Markdown mirror instantaneously offline.',
    parameters: {
      mirrorDir: { type: 'string', required: true },
      query: { type: 'string', required: true },
      limit: { type: 'integer', default: 20 },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(searchLocalMirror({ ...args, limit: args.limit ?? 20 }))
    },
  })

  const diffTool = defineTool({
    name: 'yuque_diff_changes',
    description: 'Detect locally modified documents against base_sha256 and list any pending .conflict.md files.',
    parameters: {
      mirrorDir: { type: 'string', required: true },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    isConcurrencySafe: () => true,
    async execute(args) {
      return boundedJson(diffMirrorChanges(args.mirrorDir))
    },
  })

  const pushGuardedTool = defineTool({
    name: 'yuque_push_guarded',
    description:
      'Push a local document update with base_sha256 optimistic-lock verification; refuses blind overwrite and emits .conflict.md on remote divergence.',
    parameters: {
      mirrorDir: { type: 'string', required: true },
      slug: { type: 'string', required: true },
      currentRemoteBody: { type: 'string', required: true },
      remoteTitle: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(pushYuqueGuarded(args))
    },
  })

  const resolveConflictTool = defineTool({
    name: 'yuque_resolve_conflict',
    description: 'Resolve a pending .conflict.md file by keeping local, accepting remote, or saving merged custom content.',
    parameters: {
      mirrorDir: { type: 'string', required: true },
      slug: { type: 'string', required: true },
      resolution: { type: 'string', enum: ['keep_local', 'accept_remote', 'custom_content'], required: true },
      customContent: { type: 'string' },
    },
    output: {
      schema: { type: 'string' },
      render: (_args, value) => text(value),
    },
    async execute(args) {
      return boundedJson(resolveYuqueConflict(args))
    },
  })

  return [pullTool, searchTool, diffTool, pushGuardedTool, resolveConflictTool]
}
