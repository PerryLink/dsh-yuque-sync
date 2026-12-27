import test from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import {
  diffMirrorChanges,
  pullYuqueMirror,
  pushYuqueGuarded,
  resolveYuqueConflict,
  searchLocalMirror,
} from '../dist/core/engine.js';
import { apply, inject, name } from '../dist/plugin/index.js';

test('yuque-sync mirror pull, Lake comment preservation, optimistic-lock conflict & resolution', () => {
  const dir = mkdtempSync(join(tmpdir(), 'dsh-yuque-sync-'));
  try {
    const pulled = pullYuqueMirror({
      mirrorDir: dir,
      namespace: 'team/handbook',
      remoteDocs: [
        {
          slug: 'arch-v1',
          title: '架构规范',
          lakeMeta: { format: 'lake', diagramId: 'lk_01' },
          body: '# 架构规范\n初始内容。',
          updatedAt: '2026-12-26T10:00:00Z',
        },
      ],
    });
    assert.equal(pulled.pulled, 1);
    assert.ok(existsSync(pulled.tocPath));

    const found = searchLocalMirror({ mirrorDir: dir, query: '初始内容' });
    assert.equal(found.total, 1);

    // Edit local file
    const docPath = join(dir, 'docs', 'arch-v1.md');
    const orig = readFileSync(docPath, 'utf8');
    assert.ok(orig.includes('yuque-lake:'));
    writeFileSync(docPath, `${orig}\n本地补充章节。\n`, 'utf8');

    const diff = diffMirrorChanges(dir);
    assert.equal(diff.modified.length, 1);

    // Remote also changed -> optimistic lock must block and emit .conflict.md
    const blocked = pushYuqueGuarded({
      mirrorDir: dir,
      slug: 'arch-v1',
      currentRemoteBody: '# 架构规范\n远端已被同事修改。',
    });
    assert.equal(blocked.status, 'conflict_blocked');
    assert.ok(blocked.conflictFilePath && existsSync(blocked.conflictFilePath));

    const resolved = resolveYuqueConflict({
      mirrorDir: dir,
      slug: 'arch-v1',
      resolution: 'custom_content',
      customContent: `${orig}\n合并后的最终版本。\n`,
    });
    assert.equal(resolved.conflictFileRemoved, true);
    assert.equal(diffMirrorChanges(dir).modified.length, 0);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test('plugin entry registers 5 tools', () => {
  assert.equal(name, 'dsh-yuque-sync');
  assert.deepEqual(inject, ['tools']);
  const registered = [];
  let cleanup;
  apply({
    fiber: { uid: 9, signal: { aborted: false } },
    tools: {
      register(t) {
        registered.push(t.name);
        return () => {};
      },
    },
    effect(fn) {
      cleanup = fn();
    },
  });
  assert.equal(registered.length, 5);
  cleanup();
});
