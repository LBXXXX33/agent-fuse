# Release Checklist (GitHub + ScriptCat + Afdian)

## 1. GitHub 发布
- [ ] 创建公开仓库 `agent-fuse` 并推送全部代码
- [ ] 设置 Topics：`claude-code`, `codex`, `cursor`, `agent-skills`, `context-engineering`, `userscript`
- [ ] 发布 `v1.0.0` Release（附 `npx agent-fuse init` 一行安装说明）
- [ ] 如需发 npm：`npm publish --access public`

## 2. 脚本猫 (ScriptCat) & Greasy Fork 上架
- [ ] 上传 `userscript/agent-fuse-memory-export.user.js`
- [ ] 详情页直接粘贴 `userscript/README.md` 内容
- [ ] 附上 1 张右下角悬浮面板截图 + 1 张导出 `HANDOFF-MEMORY.md` 的效果图

## 3. 爱发电 (Afdian) 后续变现衔接
- [ ] 免费开源版留在 GitHub + 脚本猫引流
- [ ] 爱发电上架进阶包（如：团队级 `HANDOFF` 模板库、ComfyUI 工作流体检包、网文长篇世界书一致性套件）
