import fs from 'node:fs';
import path from 'node:path';

export const DEFAULT_MAX_STRIKES = 2;
export const DEFAULT_MAX_FILES = 3;
export const DEFAULT_MAX_LINES = 120;

export function normalizeSignature(raw) {
  if (!raw || typeof raw !== 'string') return 'unknown-error';
  return raw
    .trim()
    .toLowerCase()
    .replace(/[a-z]:\\[^\s:]+/gi, '<path>')
    .replace(/\/[^\s:]+/g, '<path>')
    .replace(/:\d+:\d+/g, ':<line>')
    .replace(/\b\d{4,}\b/g, '<num>')
    .replace(/\s+/g, ' ')
    .slice(0, 160);
}

function getLedgerPaths(cwd) {
  const dir = path.join(cwd, '.agent-fuse');
  return {
    dir,
    jsonPath: path.join(dir, 'ledger.json'),
    mdPath: path.join(dir, 'ledger.md'),
  };
}

export function readLedger(cwd) {
  const { jsonPath } = getLedgerPaths(cwd);
  if (!fs.existsSync(jsonPath)) {
    return { strikes: {}, updatedAt: null };
  }
  try {
    const data = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    return {
      strikes: data.strikes && typeof data.strikes === 'object' ? data.strikes : {},
      updatedAt: data.updatedAt || null,
    };
  } catch {
    return { strikes: {}, updatedAt: null };
  }
}

export function renderLedgerMarkdown(state) {
  const entries = Object.values(state.strikes || {});
  const rows =
    entries.length === 0
      ? '| *(none)* | 0 | - | 0 | 0 | - |'
      : entries
          .map(
            (e) =>
              `| \`${e.signature.replace(/\|/g, '\\|')}\` | ${e.count} | ${e.lastSeen} | ${e.filesChanged} | ${e.linesChanged} | ${(e.note || '-').replace(/\|/g, '\\|')} |`
          )
          .join('\n');

  return `# Agent Fuse — Failure Ledger

> Auto-managed by \`agent-fuse\`. Last updated: ${state.updatedAt || 'never'}

## Active Strikes

| Signature | Count | Last Seen | Files Changed | Lines Changed | Note |
|---|---:|---|---:|---:|---|
${rows}

## Circuit Breaker Protocol
When \`Count >= 2\` or budget (\`3 files / 120 lines\`) is exceeded:
1. Stop editing immediately.
2. Summarize root-cause hypothesis.
3. Present 2–3 options and wait for user decision.
4. Run \`npx agent-fuse reset\` once resolved.
`;
}

export function recordFailure(
  cwd,
  {
    signature,
    filesChanged = 0,
    linesChanged = 0,
    note = '',
    maxStrikes = DEFAULT_MAX_STRIKES,
    maxFiles = DEFAULT_MAX_FILES,
    maxLines = DEFAULT_MAX_LINES,
  }
) {
  const { dir, jsonPath, mdPath } = getLedgerPaths(cwd);
  fs.mkdirSync(dir, { recursive: true });

  const state = readLedger(cwd);
  const norm = normalizeSignature(signature);
  const now = new Date().toISOString();
  const prev = state.strikes[norm] || { count: 0 };

  const entry = {
    signature: norm,
    rawSignature: String(signature || ''),
    count: prev.count + 1,
    filesChanged: Number(filesChanged) || 0,
    linesChanged: Number(linesChanged) || 0,
    note: String(note || ''),
    lastSeen: now,
  };

  state.strikes[norm] = entry;
  state.updatedAt = now;

  fs.writeFileSync(jsonPath, JSON.stringify(state, null, 2), 'utf8');
  fs.writeFileSync(mdPath, renderLedgerMarkdown(state), 'utf8');

  const reasons = [];
  if (entry.count >= maxStrikes) {
    reasons.push(`Same error signature failed ${entry.count} times (limit: ${maxStrikes})`);
  }
  if (entry.filesChanged > maxFiles) {
    reasons.push(`Files changed (${entry.filesChanged}) exceeded budget (${maxFiles})`);
  }
  if (entry.linesChanged > maxLines) {
    reasons.push(`Lines changed (${entry.linesChanged}) exceeded budget (${maxLines})`);
  }

  return {
    tripped: reasons.length > 0,
    reasons,
    entry,
    ledgerPath: mdPath,
  };
}

export function resetLedger(cwd) {
  const { dir, jsonPath, mdPath } = getLedgerPaths(cwd);
  fs.mkdirSync(dir, { recursive: true });
  const empty = { strikes: {}, updatedAt: new Date().toISOString() };
  fs.writeFileSync(jsonPath, JSON.stringify(empty, null, 2), 'utf8');
  fs.writeFileSync(mdPath, renderLedgerMarkdown(empty), 'utf8');
  return { ok: true, ledgerPath: mdPath };
}
