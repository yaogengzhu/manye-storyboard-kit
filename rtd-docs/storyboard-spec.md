# 8-Field Storyboard Specification & Character Bible

The toolkit ships two formal JSON Schemas (`schemas/character-bible.schema.json` and `schemas/storyboard.schema.json`) based on the production workflow documented in the free [Manye AI 8-Field Storyboard Template](https://manye.cc/guides/storyboard-template) and [Character Consistency Guide](https://manye.cc/guides/character-consistency).

## Separation of `fixedTraits` vs `sceneState`

The root cause of character drift is mixing permanent identity anchors with transient plot details. Our schema separates them explicitly:

- **Character Bible (`fixedTraits`)**: Permanent anchors injected into every panel where the character appears (`ageGender`, `hair`, `appearance`, `outfit`, `signatureProps`, plus `negativeTraits`).
- **Panel (`sceneState`)**: Ephemeral lighting, weather, facial expression, dirt/rain stains, or temporary props specific to that shot.

## The 8 Required Shot Fields

| Field | Purpose |
| --- | --- |
| `shotId` | Strictly ascending sequential integer (`1, 2, 3...`) |
| `sourceText` | Exact prose excerpt adapted by this panel |
| `narrativeGoal` | Story beat or emotional shift achieved by the panel |
| `cameraShot` | Framing & angle (wide establishing, medium two-shot, close-up, over-the-shoulder) |
| `characters` | Array of registered `character.id` values visible on screen |
| `singleAction` | **One** decisive, frozen physical moment suitable for a still illustration |
| `dialogue` | Structured array of `{ type, speaker, text }` bubbles (`speech`, `thought`, `narration`, `sfx`) |
| `continuityCheck` | Concrete carry-over constraint from the previous shot (position, lighting, prop hand, outfit state) |

## Programmatic Usage (ESM)

```js
import { lintStoryboard, compileStoryboardPrompts } from './src/index.mjs';

const report = lintStoryboard(storyboardJson, characterBibleJson);
console.log(report.score, report.passed, report.issues);
```
