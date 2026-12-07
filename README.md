<p align="center">
  <img src="./docs/assets/hero-banner.svg" alt="Agent Fuse Banner" width="100%" />
</p>

<h1 align="center">agent-fuse</h1>

<p align="center">
  <strong>Stop letting coding agents loop for hours, blow up your diff, or lose context across tools.</strong><br/>
  A lightweight Skill + CLI + Userscript that enforces a <strong>2-Strike Loop Fuse</strong>, <strong>Diff Budget</strong>, <strong>Verification Gate</strong>, and <strong>Web-to-Agent Memory Handoff</strong>.
</p>

<p align="center">
  <a href="./README.zh-CN.md">简体中文</a> ·
  <a href="./userscript/README.md">Userscript (ScriptCat / Greasy Fork)</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

---

## Why `agent-fuse`?

| Without `agent-fuse` | With `agent-fuse` |
|---|---|
| Agent hits the same error 8 times and burns your quota | **2-Strike Fuse**: stops on the 2nd identical failure and asks you with 2–3 options |
| Agent silently edits 14 files and 600 lines for a tiny bug | **Diff Budget**: pauses before exceeding 3 files / 120 net lines |
| Agent claims "fixed!" without running tests | **Verification Proof**: must cite exact command + exit code after final edit |
| Context dies when switching from Web Chat to Local IDE | **Memory Handoff**: export ChatGPT/Claude/DeepSeek/Doubao/Kimi to `HANDOFF-MEMORY.md` |

## Quick Start (1 Command)

```bash
npx github:LBXXXX33/agent-fuse init
```

Or target specific tools:

```bash
npx github:LBXXXX33/agent-fuse init --target claude,codex,cursor
```

Check installation status:

```bash
npx github:LBXXXX33/agent-fuse doctor
```

Track failure strikes in CI or hooks (exits with code `2` when tripped):

```bash
npx github:LBXXXX33/agent-fuse check-failure --signature "TypeError: Cannot read properties of undefined" --files 2 --lines 45
npx github:LBXXXX33/agent-fuse reset
```

## Supported Coding Agents

| Agent / Tool | Installed Files |
|---|---|
| **Claude Code** | `.claude/skills/agent-fuse/` + `CLAUDE.md` |
| **Codex** | `.codex/skills/agent-fuse/` + `AGENTS.md` |
| **OpenCode / Antigravity / Gemini** | `.agents/skills/agent-fuse/` + `AGENTS.md` |
| **Cursor** | `.cursor/rules/agent-fuse.mdc` |
| **GitHub Copilot** | `.github/copilot-instructions.md` |

> `init` uses `<!-- AGENT-FUSE:START -->` / `<!-- AGENT-FUSE:END -->` markers so it is **100% idempotent** and never overwrites your existing rules.

## Companion Userscript (ScriptCat / Greasy Fork)

Install [`userscript/agent-fuse-memory-export.user.js`](./userscript/agent-fuse-memory-export.user.js) ([One-click Raw Install](https://raw.githubusercontent.com/LBXXXX33/agent-fuse/main/userscript/agent-fuse-memory-export.user.js)) to export conversations from **ChatGPT, Claude, Gemini, DeepSeek, Doubao, and Kimi** into `HANDOFF-MEMORY.md` or `AGENTS.md` snippets in one click.

## License

MIT © 2026 agent-fuse contributors
