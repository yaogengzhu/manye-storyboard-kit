# Multi-Engine Prompt Compiler

Once a storyboard passes linting, `storyboard-kit compile` deterministically injects locked character `fixedTraits`, style preset directives, and anti-drift negative prompts for your chosen generator.

## Supported Targets

- `generic` — Clean Chinese (`--lang zh`) or English (`--lang en`) structured panel prompts
- `midjourney` — Appends `--ar <ratio> --style raw` formatting for Midjourney v6+
- `flux` — Structured natural-language scene blocks tailored for Flux models
- `comfyui` — Machine-readable JSON payload with `positive`, `negative`, `aspectRatio`, and `referenceImages`

```bash
node bin/storyboard-kit.mjs compile examples/01-fridge-monster/storyboard.json \
  --style healing --lang en --target comfyui --out comfy.json
```

For interactive prompt construction without installing Node.js, see the free [Manye AI Comic Prompt Builder](https://manye.cc/tools/comic-prompt-builder) and [Comic Prompt Breakdown Guide](https://manye.cc/guides/comic-prompts).
