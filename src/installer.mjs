import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PKG_ROOT = path.resolve(__dirname, '..');

export const ALL_TARGETS = ['claude', 'codex', 'agents', 'cursor', 'copilot'];

export function upsertMarkedBlock(existing, markerName, block) {
  const startTag = `<!-- ${markerName}:START -->`;
  const endTag = `<!-- ${markerName}:END -->`;
  const wrapped = `${startTag}\n${block.trim()}\n${endTag}`;

  if (!existing || !existing.trim()) {
    return `${wrapped}\n`;
  }

  const startIdx = existing.indexOf(startTag);
  const endIdx = existing.indexOf(endTag);

  if (startIdx !== -1 && endIdx !== -1 && endIdx > startIdx) {
    const before = existing.slice(0, startIdx).replace(/\s+$/, '');
    const after = existing.slice(endIdx + endTag.length).replace(/^\s+/, '');
    const parts = [];
    if (before) parts.push(before);
    parts.push(wrapped);
    if (after) parts.push(after);
    return `${parts.join('\n\n')}\n`;
  }

  return `${existing.replace(/\s+$/, '')}\n\n${wrapped}\n`;
}

function copyDirRecursive(src, dest) {
  fs.mkdirSync(dest, { recursive: true });
  for (const entry of fs.readdirSync(src, { withFileTypes: true })) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    if (entry.isDirectory()) {
      copyDirRecursive(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

function injectMarkdownFile(filePath, adapterPath) {
  const block = fs.readFileSync(adapterPath, 'utf8');
  const existing = fs.existsSync(filePath) ? fs.readFileSync(filePath, 'utf8') : '';
  const updated = upsertMarkedBlock(existing, 'AGENT-FUSE', block);
  fs.mkdirSync(path.dirname(filePath), { recursive: true });
  fs.writeFileSync(filePath, updated, 'utf8');
}

export function installTargets(cwd, targets = ALL_TARGETS) {
  const resolved = targets.includes('all') ? ALL_TARGETS : targets;
  const skillSrc = path.join(PKG_ROOT, 'skills', 'agent-fuse');
  const installed = [];

  for (const target of resolved) {
    if (target === 'claude') {
      copyDirRecursive(skillSrc, path.join(cwd, '.claude', 'skills', 'agent-fuse'));
      injectMarkdownFile(path.join(cwd, 'CLAUDE.md'), path.join(PKG_ROOT, 'adapters', 'claude.md'));
      installed.push('claude (.claude/skills/agent-fuse + CLAUDE.md)');
    } else if (target === 'codex') {
      copyDirRecursive(skillSrc, path.join(cwd, '.codex', 'skills', 'agent-fuse'));
      injectMarkdownFile(path.join(cwd, 'AGENTS.md'), path.join(PKG_ROOT, 'adapters', 'agents.md'));
      installed.push('codex (.codex/skills/agent-fuse + AGENTS.md)');
    } else if (target === 'agents') {
      copyDirRecursive(skillSrc, path.join(cwd, '.agents', 'skills', 'agent-fuse'));
      injectMarkdownFile(path.join(cwd, 'AGENTS.md'), path.join(PKG_ROOT, 'adapters', 'agents.md'));
      installed.push('agents (.agents/skills/agent-fuse + AGENTS.md)');
    } else if (target === 'cursor') {
      const dest = path.join(cwd, '.cursor', 'rules', 'agent-fuse.mdc');
      fs.mkdirSync(path.dirname(dest), { recursive: true });
      fs.copyFileSync(path.join(PKG_ROOT, 'adapters', 'cursor.mdc'), dest);
      installed.push('cursor (.cursor/rules/agent-fuse.mdc)');
    } else if (target === 'copilot') {
      injectMarkdownFile(
        path.join(cwd, '.github', 'copilot-instructions.md'),
        path.join(PKG_ROOT, 'adapters', 'copilot-instructions.md')
      );
      installed.push('copilot (.github/copilot-instructions.md)');
    } else {
      throw new Error(`Unknown target: ${target}. Valid targets: ${ALL_TARGETS.join(', ')}, all`);
    }
  }

  return installed;
}

export function runDoctor(cwd) {
  const checks = [
    { name: 'Claude Skill', path: path.join(cwd, '.claude', 'skills', 'agent-fuse', 'SKILL.md') },
    { name: 'CLAUDE.md', path: path.join(cwd, 'CLAUDE.md') },
    { name: 'Codex Skill', path: path.join(cwd, '.codex', 'skills', 'agent-fuse', 'SKILL.md') },
    { name: 'Agents Skill', path: path.join(cwd, '.agents', 'skills', 'agent-fuse', 'SKILL.md') },
    { name: 'AGENTS.md', path: path.join(cwd, 'AGENTS.md') },
    { name: 'Cursor Rule', path: path.join(cwd, '.cursor', 'rules', 'agent-fuse.mdc') },
    { name: 'Copilot Instructions', path: path.join(cwd, '.github', 'copilot-instructions.md') },
    { name: 'Handoff Memory', path: path.join(cwd, 'HANDOFF-MEMORY.md') },
  ];

  return checks.map((c) => ({
    name: c.name,
    path: c.path,
    present: fs.existsSync(c.path),
  }));
}
