<p align="center">
  <img src="./docs/assets/hero-banner.svg" alt="Agent Fuse Banner" width="100%" />
</p>

<h1 align="center">agent-fuse</h1>

<p align="center">
  <strong>别再让 AI 陷入 8 小时死循环、乱改一通或换个工具就失忆。</strong><br/>
  集 <strong>2 次同错自动熔断</strong>、<strong>改动预算限制</strong>、<strong>真实验证门禁</strong> 与 <strong>网页对话记忆导出</strong> 于一体的轻量级 Skill + CLI + 油猴脚本。
</p>

<p align="center">
  <a href="./README.md">English</a> ·
  <a href="./userscript/README.md">油猴脚本说明 (脚本猫 / Greasy Fork)</a> ·
  <a href="./LICENSE">MIT License</a>
</p>

---

## 解决什么痛点？

| 没有 `agent-fuse` | 使用 `agent-fuse` 后 |
|---|---|
| 同一个报错 AI 反复改 8 遍，烧光额度和时间 | **2 次同错熔断**：相同错误第 2 次失败立即停手，输出根因假设和 2–3 个选项等你拍板 |
| 修一个小 bug 顺手改了 14 个文件 | **改动预算**：默认限制单次最多改 3 个文件 / 120 行，超限先确认 |
| 嘴上说“已修复”，实际没跑测试或把 0 results 当成功 | **真实验证门禁**：必须贴出最后一次修改后的真实命令与退出码 |
| 网页端聊完方案，切回本地 IDE 上下文全断 | **跨工具记忆交接**：油猴脚本一键把 ChatGPT/Claude/DeepSeek/豆包/Kimi 导出为 `HANDOFF-MEMORY.md` |

## 一行命令开箱即用

```bash
npx github:LBXXXX33/agent-fuse init
```

只安装指定工具：

```bash
npx github:LBXXXX33/agent-fuse init --target claude,codex,cursor
```

检查当前项目配置状态：

```bash
npx github:LBXXXX33/agent-fuse doctor
```

配合脚本或 Hook 记录失败次数（触发熔断时退出码为 `2`）：

```bash
npx github:LBXXXX33/agent-fuse check-failure --signature "TypeError: Cannot read properties of undefined" --files 2 --lines 45
npx github:LBXXXX33/agent-fuse reset
```

## 兼容矩阵

| Agent / 工具 | 安装位置 |
|---|---|
| **Claude Code** | `.claude/skills/agent-fuse/` + `CLAUDE.md` |
| **Codex** | `.codex/skills/agent-fuse/` + `AGENTS.md` |
| **OpenCode / Antigravity / Gemini** | `.agents/skills/agent-fuse/` + `AGENTS.md` |
| **Cursor** | `.cursor/rules/agent-fuse.mdc` |
| **GitHub Copilot** | `.github/copilot-instructions.md` |

> 注入规则文件时使用 `<!-- AGENT-FUSE:START -->` 标记，**幂等更新**，不会破坏你原有的规则内容。

## 配套油猴脚本（脚本猫 / Greasy Fork）

安装 [`userscript/agent-fuse-memory-export.user.js`](./userscript/agent-fuse-memory-export.user.js)（[一键直装链接](https://raw.githubusercontent.com/LBXXXX33/agent-fuse/main/userscript/agent-fuse-memory-export.user.js)），在 **ChatGPT、Claude、Gemini、DeepSeek、豆包、Kimi** 网页右下角一键导出 `HANDOFF-MEMORY.md` 或 `AGENTS.md` 片段。

## License

MIT © 2026 agent-fuse contributors
