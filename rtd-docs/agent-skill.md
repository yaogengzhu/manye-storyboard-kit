# AI Agent Skill (`SKILL.md`) & LLM System Prompts

## Agent Skill Integration

Copy `skills/storyboard-kit/` into `.agents/skills/` or `.claude/skills/` to give Claude Code, Cursor, Codex, or Antigravity an end-to-end novel-to-comic workflow:

1. Extract a `character-bible.json` separating immutable traits from scene state.
2. Adapt chapter prose into an 8-field `storyboard.json`.
3. Run `storyboard-kit lint --strict` and automatically rewrite flagged multi-action or overloaded-bubble panels.
4. Compile target-specific prompts (`midjourney`, `flux`, `comfyui`, or `generic`).

## Standalone LLM Prompt Pack

The repository includes 5 ready-to-paste system prompts under `prompts/`:

- `character-bible-extractor.md`
- `novel-to-storyboard-zh.md`
- `novel-to-storyboard-en.md`
- `multi-action-splitter.md`
- `panel-qa-reviewer.md`

Full bilingual documentation and public creator guides are always available without login at [https://manye.cc/learn](https://manye.cc/learn).
