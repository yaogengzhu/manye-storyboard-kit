# Contributing to Manye Storyboard Kit

感谢你参与完善开源 AI 漫画分镜工具包！欢迎通过 Issue 或 Pull Request 贡献以下内容：

1. **新题材完整分镜案例**（放在 `examples/<编号>-<slug>/`，包含 `story.md`、`character-bible.json`、`storyboard.json`，并确保通过 `node bin/storyboard-kit.mjs lint --strict`）。
2. **更精准的连续性 Lint 规则**（如镜头轴线检查、自定义气泡长度阈值、Markdown 分镜解析器等）。
3. **更多绘图引擎提示词适配**（如 ComfyUI Workflow 节点模板、Flux / SDXL LoRA 占位语法等）。
4. **多语言提示词与文档翻译**。

## 提交前本地检查

```bash
npm run lint:examples
npm run compile:demo > /dev/null
```

请确保所有提交的故事文本与配图均为**原创或拥有合法开源授权**，不要包含任何第三方版权素材或敏感凭据。
