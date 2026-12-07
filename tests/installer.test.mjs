import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { installTargets, runDoctor, upsertMarkedBlock } from '../src/installer.mjs';

test('upsertMarkedBlock preserves existing content and updates idempotently', () => {
  const initial = '# My Project\n\nExisting rule.\n';
  const once = upsertMarkedBlock(initial, 'AGENT-FUSE', '## Block A');
  assert.ok(once.includes('Existing rule.'));
  assert.ok(once.includes('## Block A'));

  const twice = upsertMarkedBlock(once, 'AGENT-FUSE', '## Block B');
  assert.ok(twice.includes('Existing rule.'));
  assert.ok(twice.includes('## Block B'));
  assert.equal(twice.includes('## Block A'), false);
});

test('installTargets installs all targets idempotently and doctor reports OK', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'af-install-'));
  try {
    fs.writeFileSync(path.join(tmp, 'CLAUDE.md'), '# Existing Claude Rules\n', 'utf8');
    const installed = installTargets(tmp, ['all']);
    assert.equal(installed.length, 5);

    installTargets(tmp, ['all']);
    const claudeMd = fs.readFileSync(path.join(tmp, 'CLAUDE.md'), 'utf8');
    assert.ok(claudeMd.includes('# Existing Claude Rules'));
    assert.equal((claudeMd.match(/AGENT-FUSE:START/g) || []).length, 1);

    const report = runDoctor(tmp);
    const okCount = report.filter((r) => r.present).length;
    assert.equal(okCount, 7);
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
