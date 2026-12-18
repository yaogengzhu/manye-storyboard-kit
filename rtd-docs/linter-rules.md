# 10 Continuity Linter Rules

Running `node bin/storyboard-kit.mjs lint <storyboard.json>` scores each script from `0` to `100` across 10 comic-craft rules:

| Rule ID | Severity | Check Description |
| --- | --- | --- |
| `schema-required-fields` | Error | Verifies top-level metadata and all 8 mandatory fields per shot |
| `shot-sequence` | Error | Enforces strictly contiguous ascending `shotId` numbering |
| `character-bible-registered` | Error | Rejects unregistered character IDs appearing in a shot |
| `character-fixed-traits` | Warning | Flags characters missing permanent hair/face/outfit anchors |
| `single-action-overloaded` | Warning | Detects sequential connectors (`and then`, `然后`, `接着`, multi-clause chains) in `singleAction` |
| `dialogue-bubble-length` | Warning | Warns when a single bubble exceeds mobile-readable CJK-equivalent width |
| `dialogue-bubble-count` | Warning | Warns when a single panel contains more than 3 bubbles |
| `dialogue-panel-overload` | Warning | Checks aggregate text density across all bubbles in a shot |
| `dialogue-speaker-present` | Warning | Confirms speech/thought speakers are listed in `shot.characters` (or marked as off-screen/narration) |
| `continuity-anchor-detail` & `camera-monotony` | Warning / Info | Rejects vague checks (`same`, `ok`, `正常`) and flags 3+ consecutive identical camera shots |

Try loading the built-in intentionally broken storyboard in the [Interactive Web Workbench](https://yaogengzhu.github.io/manye-storyboard-kit/) to see all rules trigger live in the browser.
