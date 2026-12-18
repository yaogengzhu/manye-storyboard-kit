<div align="center">

<img src="./assets/banner.webp" alt="Manye Storyboard Kit — Open-Source AI Comic Storyboard Spec, Linter & Prompt Compiler" width="100%" />

# Manye Storyboard Kit

**Open-source 8-field AI comic storyboard specification, continuity linter CLI, prompt compiler, LLM prompt pack, and AI Agent Skill for novel-to-comic workflows.**

[中文 README](./README.md) · [**Interactive Web Workbench (GitHub Pages)**](https://yaogengzhu.github.io/manye-storyboard-kit/) · [Manye AI](https://manye.cc/) · [366 Comic Styles](https://manye.cc/comic-styles)

[![License: MIT](https://img.shields.io/badge/License-MIT-141c19.svg?style=flat-square)](./LICENSE)
[![Node.js >= 18](https://img.shields.io/badge/Node.js-%3E%3D18-3c873a?style=flat-square&logo=node.js&logoColor=white)](./package.json)
[![CI](https://github.com/yaogengzhu/manye-storyboard-kit/actions/workflows/ci.yml/badge.svg)](https://github.com/yaogengzhu/manye-storyboard-kit/actions/workflows/ci.yml)
[![Interactive Workbench](https://img.shields.io/badge/Live_Demo-GitHub_Pages-c9f352?style=flat-square&labelColor=141c19)](https://yaogengzhu.github.io/manye-storyboard-kit/)

</div>

---

## Why Manye Storyboard Kit?

Feeding raw prose straight into AI image generators usually fails in four predictable ways: **character face/outfit drift across pages, multiple sequential actions crammed into one static panel, disappearing props, and unreadable walls of bubble text on mobile screens**.

**Manye Storyboard Kit** open-sources the structured storyboarding spec and pre-generation QA tooling behind [Manye AI](https://manye.cc/). It works with **any** image pipeline — **Midjourney, Flux, SDXL, ComfyUI, or online studios**:

- **Formal JSON Schemas**: [`character-bible.schema.json`](./schemas/character-bible.schema.json) (separating immutable `fixedTraits` from per-panel `sceneState`) + [`storyboard.schema.json`](./schemas/storyboard.schema.json) (8-field sequential comic storyboard spec).
- **Zero-Dependency Node.js CLI**: `storyboard-kit lint` runs **10 practical continuity & comic-craft checks** before you spend GPU time or credits.
- **Multi-Engine Prompt Compiler**: `storyboard-kit compile` injects locked character visual anchors + style presets + anti-drift negative prompts for **Midjourney, Flux, ComfyUI JSON, or Chinese/English generic prompts**.
- **Zero-Install Interactive Web Workbench**: Open the [**GitHub Pages Workbench**](https://yaogengzhu.github.io/manye-storyboard-kit/) to edit shots live, test a broken storyboard against the linter, compile prompts, and export JSON / Markdown / CSV directly in your browser.
- **5 LLM System Prompts + AI Agent Skill**: Drop-in system prompts in [`prompts/`](./prompts/) plus a ready-to-use [`SKILL.md`](./skills/storyboard-kit/SKILL.md) for Claude Code, Cursor, Codex, and Antigravity.

---

## Real Output: Character Bible → 8-Field Storyboard → Sequential Panels

From [`examples/01-fridge-monster`](./examples/01-fridge-monster/): locking permanent visual anchors first and enforcing one decisive action per shot produces consistent multi-panel comic pages.

<table>
  <tr>
    <td align="center" width="28%">
      <img src="./assets/fridge-girl-ref.webp" alt="Protagonist character reference turnaround sheet" width="100%" /><br />
      <sub><b>1. Character Bible · Protagonist</b></sub>
    </td>
    <td align="center" width="28%">
      <img src="./assets/fridge-monster-ref.webp" alt="Fridge monster character reference turnaround sheet" width="100%" /><br />
      <sub><b>2. Character Bible · Fridge Monster</b></sub>
    </td>
    <td align="center" width="44%">
      <img src="./assets/fridge-comic-page.webp" alt="Finished 3-panel sequential comic page" width="100%" /><br />
      <sub><b>3. Sequential 3-Panel Output</b></sub>
    </td>
  </tr>
</table>

---

## Quick Start (Node.js ≥ 18, Zero Dependencies)

```bash
git clone https://github.com/yaogengzhu/manye-storyboard-kit.git
cd manye-storyboard-kit

# 1. Lint a storyboard for 8-field completeness, character drift risks & bubble length
node bin/storyboard-kit.mjs lint examples/01-fridge-monster/storyboard.json

# 2. Compile image prompts with locked character traits (zh/en, generic/midjourney/flux/comfyui)
node bin/storyboard-kit.mjs compile examples/03-ancient-inn/storyboard.json --style gufeng --lang en --target midjourney
node bin/storyboard-kit.mjs compile examples/01-fridge-monster/storyboard.json --style healing --lang en --target comfyui --out comfy.json

# 3. Export to Markdown table or Excel/Notion/Feishu CSV
node bin/storyboard-kit.mjs export examples/02-rainy-platform/storyboard.json --format md
node bin/storyboard-kit.mjs export examples/02-rainy-platform/storyboard.json --format csv --out storyboard.csv

# 4. Scaffold a new comic chapter workspace
node bin/storyboard-kit.mjs init ./my-chapter-01
```

---

## Built-in Continuity Linter Rules

1. `schema-required-fields` — Validates all 8 required shot fields (`shotId`, `sourceText`, `narrativeGoal`, `cameraShot`, `characters`, `singleAction`, `dialogue`, `continuityCheck`).
2. `shot-sequence` — Ensures strict sequential `shotId` numbering with no gaps or duplicates.
3. `character-bible-registered` — Verifies every character ID appearing in a shot is defined in `character-bible.json`.
4. `character-fixed-traits` — Warns when a character lacks immutable appearance/outfit anchors.
5. `single-action-overloaded` — Detects sequential verbs/multi-clause actions crammed into a single static panel.
6. `dialogue-bubble-length` — Flags overly long bubbles that hurt mobile legibility.
7. `dialogue-bubble-count` — Flags panels with more than 3 bubbles.
8. `dialogue-panel-overload` — Flags excessive combined text density in a single panel.
9. `dialogue-speaker-present` — Catches dialogue lines attributed to characters not listed in `shot.characters`.
10. `continuity-anchor-detail` & `camera-monotony` — Flags vague continuity notes and 3+ identical consecutive camera framings.

---

## Repository Map

- [`bin/storyboard-kit.mjs`](./bin/storyboard-kit.mjs) & [`src/`](./src/) — Zero-dependency CLI (`lint`, `compile`, `export`, `init`, `styles`)
- [`docs/index.html`](./docs/index.html) — Self-contained interactive GitHub Pages workbench
- [`schemas/`](./schemas/) — JSON Schema Draft 2020-12 definitions
- [`prompts/`](./prompts/) — 5 battle-tested LLM system prompts (including [`novel-to-storyboard-en.md`](./prompts/novel-to-storyboard-en.md))
- [`skills/storyboard-kit/SKILL.md`](./skills/storyboard-kit/SKILL.md) — Drop-in AI Agent Skill for Claude Code / Cursor / Codex
- [`templates/`](./templates/) — Copy-paste Markdown, CSV, Character Bible, and QA checklist templates
- [`examples/`](./examples/) — 4 complete multi-genre worked examples (`healing`, `slice-of-life`, `gufeng`, `stickman`)

---

## Related Online Studio & Guides

This open-source toolkit handles **storyboarding, continuity QA, and prompt compilation** independently of any model provider. If you prefer an end-to-end browser studio for Chinese fiction (character reference locking, 66 comic art styles, single-page regeneration, and ordered ZIP/long-strip export), check out [Manye AI (`manye.cc`)](https://manye.cc/) and its free no-login guides (in Chinese):

- [Online Novel-to-Comic Studio Overview](https://manye.cc/features/novel-to-comic)
- [66 Original Comic Art Styles Gallery](https://manye.cc/comic-styles)
- [Free 8-Field Storyboard Template & Worked Example](https://manye.cc/guides/storyboard-template)
- [Comic Prompt Writing & Multi-Action Splitting](https://manye.cc/guides/comic-prompts)
- [Character Consistency Checklist](https://manye.cc/guides/character-consistency)

---

## Contributing & License

Contributions (new genre examples, lint rules, engine prompt adapters, or translations) are welcome — see [CONTRIBUTING.md](./CONTRIBUTING.md). Licensed under [MIT](./LICENSE).

---

## Official Documentation & Engineering Write-ups

- **Full Documentation (Read the Docs)**: [manye-storyboard-kit.readthedocs.io](https://manye-storyboard-kit.readthedocs.io/en/latest/)
- **Engineering Deep Dives (DEV.to)**: [Why Multi-Panel AI Comics Break Consistency & 8-Field Linter](https://dev.to/yaogengzhu/why-multi-panel-ai-comics-break-consistency-and-the-zero-dependency-8-field-storyboard-linter-we-33gl) | [Compiling Multi-Engine Prompts & Shipping an Agent Skill](https://dev.to/yaogengzhu/compiling-multi-engine-ai-comic-prompts-midjourney-flux-comfyui-from-structured-json-3ffe)
- **Quick Reference Specs**: [HackMD Spec](https://hackmd.io/@yaogengzhu/manye-storyboard-kit) | [Telegraph Overview](https://telegra.ph/Manye-Storyboard-Kit-8-Field-AI-Comic-Storyboard-Spec--Zero-Dependency-Continuity-Linter-12-18) | [GitHub Gist Starter Template](https://gist.github.com/yaogengzhu/6d69cb8c97b020c0c9e27f863bb574dc)
- **Live Sandbox & Registries**: [StackBlitz Sandbox](https://stackblitz.com/github/yaogengzhu/manye-storyboard-kit) | [LibHunt](https://www.libhunt.com/r/manye-storyboard-kit) | [AgentSkill.sh](https://agentskill.sh/@yaogengzhu/storyboard-kit)
