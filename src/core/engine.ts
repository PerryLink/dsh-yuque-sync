import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, renameSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';

export interface YuqueDocSnapshot {
  slug: string;
  title: string;
  parentSlug?: string;
  order?: number;
  lakeMeta?: Record<string, string>;
  body: string;
  updatedAt: string;
}

export interface MirrorDocMeta {
  slug: string;
  title: string;
  parentSlug?: string;
  order: number;
  filePath: string;
  baseSha256: string;
  remoteSha256: string;
  lakeMeta: Record<string, string>;
  syncedAt: string;
}

export interface MirrorManifest {
  schemaVersion: 1;
  namespace: string;
  rateBucket: {
    capacity: number;
    tokens: number;
    refillPerMinute: number;
    lastRefillMs: number;
  };
  docs: MirrorDocMeta[];
}

function sha256Text(s: string): string {
  return createHash('sha256').update(s, 'utf8').digest('hex');
}

function atomicWrite(filePath: string, content: string): void {
  const abs = resolve(filePath);
  mkdirSync(dirname(abs), { recursive: true, mode: 0o700 });
  const tmp = `${abs}.${process.pid}.${Date.now()}.tmp`;
  writeFileSync(tmp, content, { encoding: 'utf8', mode: 0o600 });
  renameSync(tmp, abs);
}

function manifestPathOf(mirrorDir: string): string {
  return join(resolve(mirrorDir), '.yuque-mirror.json');
}

export function loadManifest(mirrorDir: string, namespace = 'default/repo'): MirrorManifest {
  const p = manifestPathOf(mirrorDir);
  if (!existsSync(p)) {
    return {
      schemaVersion: 1,
      namespace,
      rateBucket: { capacity: 60, tokens: 60, refillPerMinute: 60, lastRefillMs: Date.now() },
      docs: [],
    };
  }
  return JSON.parse(readFileSync(p, 'utf8')) as MirrorManifest;
}

export function saveManifest(mirrorDir: string, manifest: MirrorManifest): void {
  atomicWrite(manifestPathOf(mirrorDir), JSON.stringify(manifest, null, 2) + '\n');
}

export function consumeRateToken(manifest: MirrorManifest, cost = 1, nowMs = Date.now()): { allowed: boolean; remaining: number } {
  const elapsedMin = Math.max(0, (nowMs - manifest.rateBucket.lastRefillMs) / 60_000);
  const refilled = Math.min(
    manifest.rateBucket.capacity,
    manifest.rateBucket.tokens + elapsedMin * manifest.rateBucket.refillPerMinute,
  );
  manifest.rateBucket.lastRefillMs = nowMs;
  if (refilled < cost) {
    manifest.rateBucket.tokens = Number(refilled.toFixed(2));
    return { allowed: false, remaining: manifest.rateBucket.tokens };
  }
  manifest.rateBucket.tokens = Number((refilled - cost).toFixed(2));
  return { allowed: true, remaining: manifest.rateBucket.tokens };
}

function renderDocWithLakeComment(doc: YuqueDocSnapshot): string {
  const metaJson = JSON.stringify({
    slug: doc.slug,
    title: doc.title,
    parentSlug: doc.parentSlug ?? null,
    lakeMeta: doc.lakeMeta ?? {},
  });
  return `<!-- yuque-lake: ${metaJson} -->\n\n${doc.body.trimEnd()}\n`;
}

export function pullYuqueMirror(input: {
  mirrorDir: string;
  namespace: string;
  remoteDocs: YuqueDocSnapshot[];
}): {
  pulled: number;
  skippedConflicts: string[];
  rateRemaining: number;
  tocPath: string;
} {
  const dir = resolve(input.mirrorDir);
  mkdirSync(dir, { recursive: true });
  const manifest = loadManifest(dir, input.namespace);
  manifest.namespace = input.namespace;

  const rate = consumeRateToken(manifest, Math.max(1, Math.ceil(input.remoteDocs.length / 10)));
  if (!rate.allowed) {
    throw new Error(`RATE_LIMITED: Token bucket exhausted (${rate.remaining} tokens remaining).`);
  }

  let pulled = 0;
  const skippedConflicts: string[] = [];

  input.remoteDocs.forEach((doc, idx) => {
    const safeSlug = doc.slug.replace(/[^a-zA-Z0-9_-]/g, '_');
    const filePath = join(dir, 'docs', `${safeSlug}.md`);
    const rendered = renderDocWithLakeComment(doc);
    const remoteSha = sha256Text(rendered);

    const existing = manifest.docs.find((d) => d.slug === doc.slug);
    if (existing && existsSync(filePath)) {
      const localSha = sha256Text(readFileSync(filePath, 'utf8'));
      if (localSha !== existing.baseSha256 && remoteSha !== existing.remoteSha256) {
        // Both local and remote changed: preserve local and emit .conflict.md
        const conflictPath = join(dir, 'docs', `${safeSlug}.conflict.md`);
        const localContent = readFileSync(filePath, 'utf8');
        const merged = `<<<<<<< LOCAL (${localSha.slice(0, 8)})\n${localContent}=======\n${rendered}>>>>>>> REMOTE (${remoteSha.slice(0, 8)})\n`;
        atomicWrite(conflictPath, merged);
        existing.remoteSha256 = remoteSha;
        skippedConflicts.push(doc.slug);
        return;
      }
    }

    atomicWrite(filePath, rendered);
    const meta: MirrorDocMeta = {
      slug: doc.slug,
      title: doc.title,
      parentSlug: doc.parentSlug,
      order: doc.order ?? idx,
      filePath,
      baseSha256: remoteSha,
      remoteSha256: remoteSha,
      lakeMeta: doc.lakeMeta ?? {},
      syncedAt: new Date().toISOString(),
    };
    const pos = manifest.docs.findIndex((d) => d.slug === doc.slug);
    if (pos >= 0) manifest.docs[pos] = meta;
    else manifest.docs.push(meta);
    pulled += 1;
  });

  const tocPath = join(dir, 'toc.json');
  const toc = manifest.docs
    .slice()
    .sort((a, b) => a.order - b.order)
    .map((d) => ({ slug: d.slug, title: d.title, parentSlug: d.parentSlug ?? null, order: d.order }));
  atomicWrite(tocPath, JSON.stringify(toc, null, 2) + '\n');
  saveManifest(dir, manifest);

  return { pulled, skippedConflicts, rateRemaining: rate.remaining, tocPath };
}

export function searchLocalMirror(input: {
  mirrorDir: string;
  query: string;
  limit?: number;
}): { matches: Array<{ slug: string; title: string; snippet: string }>; total: number } {
  const manifest = loadManifest(input.mirrorDir);
  const q = input.query.trim().toLowerCase();
  const limit = Math.min(Math.max(input.limit ?? 20, 1), 100);
  const matches: Array<{ slug: string; title: string; snippet: string }> = [];

  for (const d of manifest.docs) {
    if (!existsSync(d.filePath)) continue;
    const text = readFileSync(d.filePath, 'utf8');
    const idx = text.toLowerCase().indexOf(q);
    if (idx >= 0 || d.title.toLowerCase().includes(q)) {
      const start = Math.max(0, idx - 40);
      matches.push({
        slug: d.slug,
        title: d.title,
        snippet: text.slice(start, start + 180).replace(/\s+/g, ' ').trim(),
      });
    }
  }
  return { matches: matches.slice(0, limit), total: matches.length };
}

export function diffMirrorChanges(mirrorDir: string): {
  modified: Array<{ slug: string; title: string; baseSha256: string; localSha256: string }>;
  unchangedCount: number;
  conflictFiles: string[];
} {
  const manifest = loadManifest(mirrorDir);
  const modified: Array<{ slug: string; title: string; baseSha256: string; localSha256: string }> = [];
  const conflictFiles: string[] = [];
  let unchangedCount = 0;

  for (const d of manifest.docs) {
    const conflictPath = d.filePath.replace(/\.md$/, '.conflict.md');
    if (existsSync(conflictPath)) conflictFiles.push(conflictPath);
    if (!existsSync(d.filePath)) continue;
    const localSha = sha256Text(readFileSync(d.filePath, 'utf8'));
    if (localSha !== d.baseSha256) {
      modified.push({ slug: d.slug, title: d.title, baseSha256: d.baseSha256, localSha256: localSha });
    } else {
      unchangedCount += 1;
    }
  }
  return { modified, unchangedCount, conflictFiles };
}

export function pushYuqueGuarded(input: {
  mirrorDir: string;
  slug: string;
  currentRemoteBody: string;
  remoteTitle?: string;
}): {
  status: 'pushed' | 'conflict_blocked' | 'noop';
  slug: string;
  newBaseSha256?: string;
  conflictFilePath?: string;
  rateRemaining: number;
} {
  const dir = resolve(input.mirrorDir);
  const manifest = loadManifest(dir);
  const doc = manifest.docs.find((d) => d.slug === input.slug);
  if (!doc) throw new Error(`Slug not found in mirror: ${input.slug}`);

  const rate = consumeRateToken(manifest, 1);
  if (!rate.allowed) {
    throw new Error(`RATE_LIMITED: Token bucket exhausted (${rate.remaining} tokens remaining).`);
  }

  const localText = readFileSync(doc.filePath, 'utf8');
  const localSha = sha256Text(localText);
  if (localSha === doc.baseSha256) {
    saveManifest(dir, manifest);
    return { status: 'noop', slug: doc.slug, rateRemaining: rate.remaining };
  }

  const remoteRendered = renderDocWithLakeComment({
    slug: doc.slug,
    title: input.remoteTitle ?? doc.title,
    parentSlug: doc.parentSlug,
    lakeMeta: doc.lakeMeta,
    body: input.currentRemoteBody,
    updatedAt: new Date().toISOString(),
  });
  const liveRemoteSha = sha256Text(remoteRendered);

  if (liveRemoteSha !== doc.baseSha256) {
    // Optimistic lock failed: refuse blind overwrite and emit .conflict.md
    const conflictPath = doc.filePath.replace(/\.md$/, '.conflict.md');
    const merged = `<<<<<<< LOCAL (${localSha.slice(0, 8)})\n${localText}=======\n${remoteRendered}>>>>>>> REMOTE (${liveRemoteSha.slice(0, 8)})\n`;
    atomicWrite(conflictPath, merged);
    doc.remoteSha256 = liveRemoteSha;
    saveManifest(dir, manifest);
    return {
      status: 'conflict_blocked',
      slug: doc.slug,
      conflictFilePath: conflictPath,
      rateRemaining: rate.remaining,
    };
  }

  doc.baseSha256 = localSha;
  doc.remoteSha256 = localSha;
  doc.syncedAt = new Date().toISOString();
  saveManifest(dir, manifest);
  return {
    status: 'pushed',
    slug: doc.slug,
    newBaseSha256: localSha,
    rateRemaining: rate.remaining,
  };
}

export function resolveYuqueConflict(input: {
  mirrorDir: string;
  slug: string;
  resolution: 'keep_local' | 'accept_remote' | 'custom_content';
  customContent?: string;
}): { slug: string; resolvedSha256: string; conflictFileRemoved: boolean } {
  const dir = resolve(input.mirrorDir);
  const manifest = loadManifest(dir);
  const doc = manifest.docs.find((d) => d.slug === input.slug);
  if (!doc) throw new Error(`Slug not found in mirror: ${input.slug}`);

  const conflictPath = doc.filePath.replace(/\.md$/, '.conflict.md');
  let finalText = readFileSync(doc.filePath, 'utf8');

  if (input.resolution === 'accept_remote' && existsSync(conflictPath)) {
    const rawConflict = readFileSync(conflictPath, 'utf8');
    const m = /=======\n([\s\S]*?)>>>>>>> REMOTE/.exec(rawConflict);
    if (m) finalText = m[1];
  } else if (input.resolution === 'custom_content') {
    if (!input.customContent) throw new Error('customContent is required for resolution=custom_content');
    finalText = input.customContent;
  }

  atomicWrite(doc.filePath, finalText);
  const sha = sha256Text(finalText);
  doc.baseSha256 = sha;
  doc.remoteSha256 = sha;
  doc.syncedAt = new Date().toISOString();
  saveManifest(dir, manifest);

  let removed = false;
  if (existsSync(conflictPath)) {
    rmSync(conflictPath, { force: true });
    removed = true;
  }

  return { slug: doc.slug, resolvedSha256: sha, conflictFileRemoved: removed };
}
