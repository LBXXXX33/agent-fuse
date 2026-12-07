#!/usr/bin/env node
import path from 'node:path';
import { installTargets, runDoctor, ALL_TARGETS } from '../src/installer.mjs';
import { recordFailure, resetLedger } from '../src/ledger.mjs';

function parseArgs(argv) {
  const args = argv.slice(2);
  const cmd = args[0] || '--help';
  const flags = {};
  for (let i = 1; i < args.length; i++) {
    const token = args[i];
    if (token.startsWith('--')) {
      const key = token.slice(2);
      const next = args[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i++;
      } else {
        flags[key] = true;
      }
    }
  }
  return { cmd, flags };
}

function printHelp() {
  console.log(`agent-fuse — 2-Strike Loop Fuse & Verification Gate for Coding Agents

Usage:
  agent-fuse init [--target all|claude,codex,agents,cursor,copilot] [--cwd <dir>]
  agent-fuse check-failure --signature "<error>" [--files <n>] [--lines <n>] [--note "<text>"] [--cwd <dir>]
  agent-fuse reset [--cwd <dir>]
  agent-fuse doctor [--cwd <dir>]
  agent-fuse --help

Exit codes:
  0  Success / within budget
  1  Invalid arguments or runtime error
  2  Circuit breaker TRIPPED (2nd strike or diff budget exceeded)`);
}

const { cmd, flags } = parseArgs(process.argv);
const cwd = path.resolve(typeof flags.cwd === 'string' ? flags.cwd : process.cwd());

try {
  if (cmd === '--help' || cmd === '-h' || cmd === 'help') {
    printHelp();
  } else if (cmd === 'init') {
    const rawTarget = typeof flags.target === 'string' ? flags.target : 'all';
    const targets = rawTarget.split(',').map((s) => s.trim()).filter(Boolean);
    const installed = installTargets(cwd, targets.length ? targets : ALL_TARGETS);
    console.log(`Installed agent-fuse in ${cwd}:`);
    for (const item of installed) {
      console.log(`  - ${item}`);
    }
  } else if (cmd === 'check-failure') {
    if (typeof flags.signature !== 'string' || !flags.signature.trim()) {
      console.error('Error: --signature "<error>" is required.');
      process.exitCode = 1;
    } else {
      const result = recordFailure(cwd, {
        signature: flags.signature,
        filesChanged: flags.files,
        linesChanged: flags.lines,
        note: flags.note || '',
      });
      if (result.tripped) {
        console.log('🚨 AGENT-FUSE TRIPPED — STOP EDITING CODE IMMEDIATELY');
        for (const reason of result.reasons) {
          console.log(`  - ${reason}`);
        }
        console.log(`  - Ledger: ${result.ledgerPath}`);
        console.log('  - Next: Summarize root cause + 2-3 options for user, then run `agent-fuse reset`.');
        process.exitCode = 2;
      } else {
        console.log(`Recorded strike ${result.entry.count}/2 for "${result.entry.signature}".`);
        console.log(`Ledger: ${result.ledgerPath}`);
      }
    }
  } else if (cmd === 'reset') {
    const res = resetLedger(cwd);
    console.log(`Agent Fuse ledger reset: ${res.ledgerPath}`);
  } else if (cmd === 'doctor') {
    const report = runDoctor(cwd);
    console.log(`Agent Fuse Doctor (${cwd}):`);
    for (const item of report) {
      console.log(`  [${item.present ? 'OK' : '--'}] ${item.name}`);
    }
  } else {
    console.error(`Unknown command: ${cmd}`);
    printHelp();
    process.exitCode = 1;
  }
} catch (err) {
  console.error(`Error: ${err.message}`);
  process.exitCode = 1;
}
