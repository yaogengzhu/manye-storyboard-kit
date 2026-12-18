<div align="center">

<img src="./assets/banner.webp" alt="Manye Storyboard Kit — AI 小说转漫画 8 字段分镜规范与工具包" width="100%" />

# Manye Storyboard Kit｜AI 漫画 8 字段分镜规范、连续性 Linter 与提示词编译器

**开源 · 零依赖 CLI · 在线交互工作台 · LLM 提示词包 · AI Agent Skill**

[English README](./README.en.md) · [**在线免费试用工作台 (GitHub Pages)**](https://yaogengzhu.github.io/manye-storyboard-kit/) · [漫页AI 官网](https://manye.cc/) · [3366 款漫画画风图鉴](https://manye.cc/comic-styles) · [免费创作教程](https://manye.cc/learn)

[![License: MIT](https://img.shields.io/badge/License-MIT-141c19.svg?style=flat-square)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-3c873a?style=flat-square&logo=node.js&logoColor=white)](./package.json)
[![CI](https://github.com/yaogengzhu/manye-storyboard-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/yaogengzhu/manye-storyboard-kit/actions/workflows/ci.yml)
[![Interactive Workbench](https://img.shields.io/badge/Live_Demo-GitHub_Pages-c9f352?style=flat-square&labelColor=141c19)](https://yaogengzhu.github.io/manye-storyboard-kit/)

</div>

---

## 为什么做这个开源工具包？

直接把小说丢给通用 AI 绘图模型做连环漫画，最常踩 4 个坑：**跨页换脸换衣服、单格塞进三四个先后动作、道具上下页凭空瞬移、手机端气泡文字挤成一团**。

**Manye Storyboard Kit** 把我们在打磨 [漫页AI](https://manye.cc/) 过程中沉淀下来的**结构化分镜工程方案**完全开源出来——无论你用 **Midjourney、Flux、SDXL、ComfyUI** 还是在线工作台，都可以直接用这套工具把小说正文变成**可校验、可编译、跨页稳定**的连续漫画脚本：

- **📐 开放 JSON Schema 规范**：[`character-bible.schema.json`](./schemas/character-bible.schema.json)（固定视觉锚点 vs 剧情临时状态分离）+ [`storyboard.schema.json`](./schemas/storyboard.schema.json)（标准 8 字段分镜结构）。
- **🔍 零依赖分镜 Linter CLI**：`storyboard-kit lint` 自动执行 **10 项漫画连续性与可读性体检**（抓出多动作堆叠、未登记角色、离屏说话人、超长气泡、空泛连续性检查与景别单调）。
- **⚡ 多引擎提示词编译器**：`storyboard-kit compile` 自动把角色定妆卡的 `fixedTraits` 注入每一镜，一键输出适配 **中文生图 / Midjourney / Flux / ComfyUI JSON** 的正负向提示词。
- **🌐 零安装在线交互工作台**：打开 [**GitHub Pages 在线工作台**](https://yaogengzhu.github.io/manye-storyboard-kit/) 即可浏览器本地编辑、实时看体检得分与抓错演示、一键导出 JSON / Markdown / 飞书 Excel CSV。
- **🤖 5 套 LLM 系统提示词 + AI Agent Skill**：开箱即用于 ChatGPT / Claude / DeepSeek / Kimi，并提供可直接安装给 Claude Code / Cursor / Codex 的 [`SKILL.md`](./skills/storyboard-kit/SKILL.md)。

---

## 实测效果：角色定妆锁定 → 8 字段拆镜 → 连续漫画成品

以仓库内置的 [`examples/01-fridge-monster`](./examples/01-fridge-monster/) 为例，先用角色定妆卡锁死「深棕微卷发 + 亮橙开衫 + 草绿内搭」与「拳头大小怪兽 + 双软角 + 透明小书包」，再坚持一镜一动作与短气泡，即可稳定产出连续三格页面：

<table>
  <tr>
    <td align="center" width="28%">
      <img src="./assets/fridge-girl-ref.webp" alt="女主角色定妆三视图" width="100%" /><br />
      <sub><b>① 角色定妆卡 · 林夕</b>（固定发型与配色）</sub>
    </td>
    <td align="center" width="28%">
      <img src="./assets/fridge-monster-ref.webp" alt="冰箱小怪兽定妆三视图" width="100%" /><br />
      <sub><b>② 角色定妆卡 · 小怪兽</b>（双软角 + 透明书包）</sub>
    </td>
    <td align="center" width="44%">
      <img src="./assets/fridge-comic-page.webp" alt="三格连续漫画实测成品" width="100%" /><br />
      <sub><b>③ 连续三格成图</b>（角色、服饰、气泡与道具连贯）</sub>
    </td>
  </tr>
</table>

---

## <a id="quick-start"></a>30 秒上手 CLI（零第三方依赖，仅需 Node.js ≥ 18）

```bash
git clone https://github.com/yaogengzhu/manye-storyboard-kit.git
cd manye-storyboard-kit

# 1. 对分镜脚本运行 10 项连续性与规范体检
node bin/storyboard-kit.mjs lint examples/01-fridge-monster/storyboard.json

# 2. 编译为不同生图引擎提示词（支持 zh/en、generic/midjourney/flux/comfyui）
node bin/storyboard-kit.mjs compile examples/01-fridge-monster/storyboard.json --style healing
node bin/storyboard-kit.mjs compile examples/03-ancient-inn/storyboard.json --style gufeng --lang en --target midjourney
node bin/storyboard-kit.mjs compile examples/01-fridge-monster/storyboard.json --style healing --lang en --target comfyui --out comfy.json

# 3. 导出 Markdown 分镜表或 Excel / 飞书 / Notion 可直接导入的 CSV（带 UTF-8 BOM）
node bin/storyboard-kit.mjs export examples/02-rainy-platform/storyboard.json --format md
node bin/storyboard-kit.mjs export examples/02-rainy-platform/storyboard.json --format csv --out storyboard.csv

# 4. 1 秒初始化你自己的新章节分镜目录
node bin/storyboard-kit.mjs init ./my-chapter-01
```

不想克隆仓库？直接打开 [**在线交互工作台（GitHub Pages）**](https://yaogengzhu.github.io/manye-storyboard-kit/)，点击「`⚠️ 载入缺陷样例`」即可亲眼看到 Linter 如何在生图前拦下 6 类高频翻车问题。

---

## 10 项内置分镜连续性体检规则

| 规则 ID | 级别 | 检测目标 | 解决的真实痛点 |
| --- | --- | --- | --- |
| `schema-required-fields` | Error | 必填 8 字段完整性检查 | 防止漏写景别、连续性或说话人导致生图失控 |
| `shot-sequence` | Error | 镜头编号严格递增校验 | 避免重号、跳号导致最终打包缺页错序 |
| `character-bible-registered` | Error | 出场角色是否已在定妆卡登记 | 杜绝凭空冒出未锁定外观的新角色 |
| `character-fixed-traits` | Warning | 角色卡是否锁定外貌与服装锚点 | 防止第 1 页与第 5 页换脸、换发长、换衣服 |
| `single-action-overloaded` | Warning | 单镜多动作堆叠识别（先后连接词/多子句） | 避免 AI 把“跑来+接本子+转身”糊进一格 |
| `dialogue-bubble-length` | Warning | 单条气泡阅读长度检查（建议 ≤ 36 汉字） | 防止手机端竖屏阅读时气泡字太小或糊字 |
| `dialogue-bubble-count` | Warning | 单镜气泡数量检查（建议 ≤ 3 个） | 避免气泡遮挡画面主体、打乱阅读动线 |
| `dialogue-panel-overload` | Warning | 单镜总字数密度检查 | 控制图文信息密度，留足画面情绪留白 |
| `dialogue-speaker-present` | Warning | 说话人是否在本镜出场列表内 | 防止气泡尾巴指错人或漏标画外音/旁白 |
| `continuity-anchor-detail` / `camera-monotony` | Warning / Info | 连续性说明具体度 & 连续 3 镜同景别提示 | 防止敷衍写“一致/正常”，保持远-中-近镜头节奏 |

---

## 仓库内容总览

| 目录 / 文件 | 用途说明 |
| --- | --- |
| [`bin/storyboard-kit.mjs`](./bin/storyboard-kit.mjs) & [`src/`](./src/) | 零依赖 Node.js CLI（`lint` / `compile` / `export` / `init` / `styles`） |
| [`docs/index.html`](./docs/index.html) | GitHub Pages 在线交互式分镜编辑器、实时体检与提示词编译器 |
| [`schemas/`](./schemas/) | 正式 JSON Schema（`storyboard.schema.json`、`character-bible.schema.json`） |
| [`prompts/`](./prompts/) | 5 套可直接复制的 LLM 系统提示词（中英拆镜、角色锚点提取、多动作改写、验稿 QA） |
| [`skills/storyboard-kit/SKILL.md`](./skills/storyboard-kit/SKILL.md) | AI Agent Skill，可直接放入 Claude Code / Cursor / Codex 使用 |
| [`templates/`](./templates/) | 空白可复制 8 字段 Markdown / CSV 模板、角色卡模板与出图验稿清单 |
| [`examples/`](./examples/) | 4 套多题材完整案例：`01 深夜冰箱小怪兽`、`02 雨中站台`、`03 雨夜古风客栈`、`04 火柴人职场推文` |
| [`guides/style-presets.md`](./guides/style-presets.md) | 7 大内置画风预设词库与不同题材构图要点 |

---

## 与 AI Agent / 大模型配合使用

- **ChatGPT / Claude / DeepSeek / Kimi**：直接复制 [`prompts/novel-to-storyboard-zh.md`](./prompts/novel-to-storyboard-zh.md) 作为系统提示词，粘贴你的小说正文即可输出标准 JSON，再丢给 `storyboard-kit lint` 校验。
- **Claude Code / Cursor / Codex / Antigravity**：将 [`skills/storyboard-kit`](./skills/storyboard-kit/) 复制到你的 `.agents/skills/` 或 `.claude/skills/` 目录，让 Agent 自动帮你完成「建角色卡 → 拆 8 字段分镜 → 自动 Lint 修复 → 编译生图提示词」。

---

## 延伸工具与免费图文教程

本开源仓库专注于**分镜规范、脚本校验与提示词编译**，本身不捆绑任何私有模型或付费服务，可搭配任意本地或云端绘图工作流使用。

如果你希望在浏览器里直接跑完「**导入小说/TXT → 角色定妆参考 → 分镜编辑 → 366 款原创画风选型 → 试生成与单页重绘 → 顺序打包导出 ZIP / 长图**」完整出图流程，可以访问项目发起方 **[漫页AI（manye.cc）](https://manye.cc/)**，或免费免登录阅读以下方法论指南：

| 专题方向 | 免登录公开入口 |
| --- | --- |
| 小说转漫画全流程工作台说明 | [漫页AI 工具说明](https://manye.cc/features/novel-to-comic) |
| 小说推文漫画制作专题 | [小说推文漫画专题](https://manye.cc/features/novel-promotion) |
| 366 款原创漫画画风实拍图鉴 | [画风图鉴](https://manye.cc/comic-styles)（含 [古风](https://manye.cc/comic-styles/gufeng) · [治愈](https://manye.cc/comic-styles/healing) · [火柴人](https://manye.cc/comic-styles/stickman) · [悬疑](https://manye.cc/comic-styles/horror) · [言情](https://manye.cc/comic-styles/romance)） |
| 8 字段分镜文本模板与六镜案例 | [免费分镜模板教程](https://manye.cc/guides/storyboard-template) |
| 多动作拆镜与画面提示词写法 | [漫画提示词写法指南](https://manye.cc/guides/comic-prompts) |
| 固定特征与剧情状态分离防换脸 | [人物一致性检查指南](https://manye.cc/guides/character-consistency) |
| 积分、单页重绘与导出常见问题 | [FAQ 常见问题](https://manye.cc/faq) |

> 客观边界说明：漫页AI 当前专注静态连续漫画图文生成与单页重绘，不包含自动配音成片；在线生成需登录账号，具体模型与权益以官网实时页面说明为准。

---

## 参与贡献与开源协议

欢迎提交 Pull Request 补充新的题材分镜案例、Lint 体检规则、ComfyUI / Flux 适配模板或英文翻译，详见 [CONTRIBUTING.md](./CONTRIBUTING.md)。

本仓库代码、Schema、提示词与示例采用 [MIT License](./LICENSE) 开源。如果这套分镜工具包帮你省下了反复返工重画的时间，欢迎点一颗 **Star ⭐** 支持！

---

## 官方文档与技术延伸阅读

- **Read the Docs 完整技术文档**：[manye-storyboard-kit.readthedocs.io](https://manye-storyboard-kit.readthedocs.io/en/latest/)
- **工程实战长文（DEV.to）**：[为什么多格 AI 漫画容易跨页换脸及 8 字段 Linter 设计](https://dev.to/yaogengzhu/why-multi-panel-ai-comics-break-consistency-and-the-zero-dependency-8-field-storyboard-linter-we-33gl) ｜ [从结构化 JSON 编译多引擎漫画提示词与 Agent Skill](https://dev.to/yaogengzhu/compiling-multi-engine-ai-comic-prompts-midjourney-flux-comfyui-from-structured-json-3ffe)
- **公开分镜规范速查**：[HackMD 在线规范](https://hackmd.io/@yaogengzhu/manye-storyboard-kit) ｜ [Telegraph 技术概览](https://telegra.ph/Manye-Storyboard-Kit-8-Field-AI-Comic-Storyboard-Spec--Zero-Dependency-Continuity-Linter-12-18) ｜ [GitHub Gist 起始模板](https://gist.github.com/yaogengzhu/6d69cb8c97b020c0c9e27f863bb574dc)
- **在线运行与开源目录**：[StackBlitz 实时沙盒](https://stackblitz.com/github/yaogengzhu/manye-storyboard-kit) ｜ [LibHunt 开源页](https://www.libhunt.com/r/manye-storyboard-kit) ｜ [AgentSkill.sh 技能页](https://agentskill.sh/@yaogengzhu/storyboard-kit)
