import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { normalizeSignature, recordFailure, resetLedger, readLedger } from '../src/ledger.mjs';

test('normalizeSignature strips paths and line numbers', () => {
  const norm = normalizeSignature('Error at C:\\repo\\src\\app.js:42:10 - ENOENT');
  assert.equal(norm.includes('c:\\repo'), false);
  assert.equal(norm.includes(':42:10'), false);
  assert.match(norm, /<path>/);
});

test('2-strike loop fuse trips on second identical failure and resets cleanly', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'af-ledger-'));
  try {
    const first = recordFailure(tmp, { signature: 'TypeError: x is undefined', filesChanged: 1, linesChanged: 10 });
    assert.equal(first.tripped, false);
    assert.equal(first.entry.count, 1);

    const second = recordFailure(tmp, { signature: 'TypeError: x is undefined', filesChanged: 1, linesChanged: 12 });
    assert.equal(second.tripped, true);
    assert.equal(second.entry.count, 2);
    assert.ok(fs.existsSync(second.ledgerPath));

    resetLedger(tmp);
    const afterReset = readLedger(tmp);
    assert.deepEqual(afterReset.strikes, {});
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});

test('diff budget trips when files > 3 or lines > 120', () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'af-budget-'));
  try {
    const overFiles = recordFailure(tmp, { signature: 'Lint error', filesChanged: 4, linesChanged: 20 });
    assert.equal(overFiles.tripped, true);
    assert.ok(overFiles.reasons.some((r) => r.includes('Files changed')));

    const overLines = recordFailure(tmp, { signature: 'Build error', filesChanged: 1, linesChanged: 150 });
    assert.equal(overLines.tripped, true);
    assert.ok(overLines.reasons.some((r) => r.includes('Lines changed')));
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true });
  }
});
