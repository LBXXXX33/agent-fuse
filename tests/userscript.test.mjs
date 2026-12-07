import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const USERSCRIPT_PATH = path.resolve(__dirname, '../userscript/agent-fuse-memory-export.user.js');
const sandbox = { module: { exports: {} }, exports: {} };
vm.runInNewContext(fs.readFileSync(USERSCRIPT_PATH, 'utf8'), sandbox);
const exporter = sandbox.module.exports;

test('userscript header contains required metadata', () => {
  const src = fs.readFileSync(USERSCRIPT_PATH, 'utf8');
  assert.match(src, /@name\s+/);
  assert.match(src, /@name:zh-CN\s+/);
  assert.match(src, /@version\s+1\.0\.0/);
  assert.match(src, /@license\s+MIT/);
  assert.match(src, /https:\/\/chatgpt\.com\/\*/);
  assert.match(src, /https:\/\/claude\.ai\/\*/);
  assert.match(src, /https:\/\/chat\.deepseek\.com\/\*/);
  assert.match(src, /https:\/\/www\.doubao\.com\/\*/);
});

test('detectPlatform identifies supported hosts', () => {
  assert.equal(exporter.detectPlatform('chatgpt.com').id, 'chatgpt');
  assert.equal(exporter.detectPlatform('claude.ai').id, 'claude');
  assert.equal(exporter.detectPlatform('gemini.google.com').id, 'gemini');
  assert.equal(exporter.detectPlatform('chat.deepseek.com').id, 'deepseek');
  assert.equal(exporter.detectPlatform('www.doubao.com').id, 'doubao');
  assert.equal(exporter.detectPlatform('kimi.moonshot.cn').id, 'kimi');
});

test('formatters output handoff, agents snippet, and full archive', () => {
  const msgs = [
    { role: 'user', text: 'Fix bug in src/ledger.mjs and run npm test' },
    { role: 'assistant', text: 'Updated src/ledger.mjs. Run `npm test` to verify.' },
  ];
  const handoff = exporter.formatHandoffMarkdown(msgs, { platform: 'DeepSeek', limit: 10 });
  assert.match(handoff, /# HANDOFF-MEMORY/);
  assert.match(handoff, /src\/ledger\.mjs/);
  assert.match(handoff, /npm test/);

  const snippet = exporter.formatAgentsSnippet(msgs, { platform: 'DeepSeek', limit: 6 });
  assert.match(snippet, /<!-- AGENT-FUSE-MEMORY:START -->/);

  const archive = exporter.formatFullArchive(msgs, { platform: 'DeepSeek' });
  assert.match(archive, /# DeepSeek Conversation Archive/);
  assert.match(archive, /Total Turns\*\*: 2/);
});
