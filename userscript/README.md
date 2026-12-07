# Agent Fuse — AI 对话一键导出为 Agent 记忆 (脚本猫 / Greasy Fork)

> 解决痛点：**网页端聊完需求/排查完方案，换电脑或切到本地 Claude Code / Codex / Cursor 时上下文全断。**

## 支持平台
- ChatGPT (`chatgpt.com` / `chat.openai.com`)
- Claude (`claude.ai`)
- Gemini (`gemini.google.com`)
- DeepSeek (`chat.deepseek.com`)
- 豆包 (`www.doubao.com`)
- Kimi (`kimi.moonshot.cn` / `www.kimi.com`)

## 三种导出模式
1. **`HANDOFF-MEMORY.md`（推荐）**：自动提取核心目标、文中提到的文件路径与终端命令、最近 N 轮对话，以及估算 Token 数。放到项目根目录后，搭配 `npx agent-fuse init` 即可让本地 Coding Agent 自动读取接力。
2. **`AGENTS.md / CLAUDE.md` 片段**：生成带 `<!-- AGENT-FUSE-MEMORY:START -->` 标记的精简上下文块，直接粘贴到项目规则文件。
3. **完整对话归档**：保留全部轮次的完整 Markdown 备份。

## 联动使用（推荐）
- 脚本猫 / Tampermonkey 一键直装：https://raw.githubusercontent.com/LBXXXX33/agent-fuse/main/userscript/agent-fuse-memory-export.user.js
- GitHub 仓库：https://github.com/LBXXXX33/agent-fuse

在本地项目根目录执行：
```bash
npx github:LBXXXX33/agent-fuse init
```
即可同时获得 **2 次同错自动熔断 + 改动预算控制 + 真实验证门禁 + `HANDOFF-MEMORY.md` 自动读取**。
