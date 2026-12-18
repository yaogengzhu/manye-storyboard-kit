# Manye Storyboard Kit Documentation

**Manye Storyboard Kit** is an MIT-licensed, zero-dependency Node.js toolkit that standardizes **novel-to-comic AI storyboarding**, pre-generation **continuity linting**, and **multi-engine prompt compilation** (Midjourney, Flux, SDXL, ComfyUI, and online studios).

Created and maintained by the team behind **[Manye AI (漫页AI)](https://manye.cc/)**, an online novel-to-comic creation workbench featuring **366 original comic art styles**.

## Core Resources

- **Online Novel-to-Comic Studio**: [https://manye.cc/](https://manye.cc/)
- **366 Comic Styles Gallery**: [https://manye.cc/comic-styles](https://manye.cc/comic-styles)
- **Free No-Login Creation Guides**: [https://manye.cc/learn](https://manye.cc/learn)
- **Interactive Browser Workbench (GitHub Pages)**: [https://yaogengzhu.github.io/manye-storyboard-kit/](https://yaogengzhu.github.io/manye-storyboard-kit/)
- **Free Online Prompt Builder**: [https://manye.cc/tools/comic-prompt-builder](https://manye.cc/tools/comic-prompt-builder)
- **Source Code (MIT)**: [https://github.com/yaogengzhu/manye-storyboard-kit](https://github.com/yaogengzhu/manye-storyboard-kit)

## Quick Start (Node.js ≥ 18, Zero Dependencies)

```bash
git clone https://github.com/yaogengzhu/manye-storyboard-kit.git
cd manye-storyboard-kit

# 1. Run all 10 continuity and readability checks
node bin/storyboard-kit.mjs lint examples/01-fridge-monster/storyboard.json --strict

# 2. Compile to Midjourney / Flux / ComfyUI prompts
node bin/storyboard-kit.mjs compile examples/03-ancient-inn/storyboard.json --style gufeng --lang en --target midjourney

# 3. Export Markdown or Excel/Feishu-ready UTF-8 BOM CSV
node bin/storyboard-kit.mjs export examples/02-rainy-platform/storyboard.json --format csv --out storyboard.csv
```

## Why Structured Storyboarding Matters

When authors paste raw prose straight into AI image generators, sequential comics routinely break in four predictable ways:

1. **Cross-panel character drift** — hair length, face shape, and clothing morph from panel 1 to panel 4.
2. **Multi-action crowding** — stuffing two or three sequential verbs into one static frame causes warped limbs and confusing staging.
3. **Prop teleportation** — an object held in panel 2 disappears or swaps hands in panel 3.
4. **Unreadable mobile dialogue** — dense text blocks shrink to illegible pixels on vertical webtoon screens.

Manye Storyboard Kit catches these structural errors **before** any image generation credit or GPU time is spent.
