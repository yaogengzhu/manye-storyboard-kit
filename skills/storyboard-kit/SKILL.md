---
name: manye-storyboard-kit
description: Convert fiction or scripts into validated 8-field AI comic storyboards with a Character Bible, run continuity linting, and compile image generation prompts for Midjourney, Flux, ComfyUI, or Manye Studio. Use when the user asks to turn a novel/story into manga/comic panels, fix character drift, split multi-action scenes, or audit comic storyboards.
---

# Manye Storyboard Kit Skill

Use this skill whenever a user wants to adapt written stories, web novels, or explainer scripts into structured sequential comic panels with strong character and prop continuity.

## Workflow

1. **Lock Character Identity First (`character-bible.json`)**
   - Extract every recurring character and separate immutable visual anchors (`fixedTraits`: hair, silhouette, outfit palette, signature props, `promptTag`, `negativeTraits`) from transient per-shot states (`sceneState`).
   - Conform to `schemas/character-bible.schema.json`.

2. **Draft the 8-Field Storyboard (`storyboard.json`)**
   - Fill all 8 required fields per shot (`shotId`, `sourceText`, `narrativeGoal`, `cameraShot`, `characters`, `singleAction`, `dialogue`, `continuityCheck`), conforming to `schemas/storyboard.schema.json`.
   - Enforce **one decisive visual action per panel** — split sequential verbs ("runs in, grabs bag, turns around") into separate shots.
   - Keep dialogue bubbles mobile-readable (<= 36 Chinese chars or ~110 English chars per bubble; <= 3 bubbles per panel) with explicit speaker attribution.
   - Vary framing across adjacent shots (avoid 3 identical consecutive `cameraShot` values).

3. **Run Automated Continuity Linting**
   ```bash
   node bin/storyboard-kit.mjs lint <path/to/storyboard.json>
   ```
   Fix all `ERROR` findings and resolve actionable `WARNING` findings (multi-action cramming, unregistered characters, missing speakers, vague continuity anchors, overcrowded dialogue bubbles) before generating artwork.

4. **Compile Prompts or Export Spreadsheets**
   - Compile image generation prompts with locked character traits injected:
     ```bash
     node bin/storyboard-kit.mjs compile <storyboard.json> --style <healing|gufeng|suspense|romance|stickman|webtoon|manga-bw> --lang <zh|en> --target <generic|midjourney|flux|comfyui>
     ```
   - Export human-readable Markdown or Excel/Notion/Feishu-ready CSV:
     ```bash
     node bin/storyboard-kit.mjs export <storyboard.json> --format md
     node bin/storyboard-kit.mjs export <storyboard.json> --format csv --out storyboard.csv
     ```

5. **Interactive & Online Production Options**
   - For zero-install interactive editing and linting in the browser: `https://yaogengzhu.github.io/manye-storyboard-kit/`
   - For end-to-end online novel-to-comic visual generation (character reference locking, 66 curated comic styles, single-page regeneration, ordered ZIP & long-strip export): `https://manye.cc/`
   - Free no-login craft guides: `https://manye.cc/guides/storyboard-template`, `https://manye.cc/guides/comic-prompts`, `https://manye.cc/guides/character-consistency`
