import fs from 'node:fs';
import path from 'node:path';

const REQUIRED_SHOT_FIELDS = [
  'shotId',
  'sourceText',
  'narrativeGoal',
  'cameraShot',
  'characters',
  'singleAction',
  'dialogue',
  'continuityCheck',
];

const SEQUENTIAL_ACTION_PATTERNS = [
  /然后|接着|随后|紧接着|之后又|再把|转而又|完后又/,
  /先.{1,16}(?:再|又|然后)/,
  /\band then\b|\bafter that\b|\bfollowed by\b|\bnext,\s/i,
];

const VAGUE_CONTINUITY_VALUES = new Set([
  '无',
  '正常',
  '一致',
  '同上',
  'ok',
  'none',
  'n/a',
  'same',
  '-',
]);

const NARRATION_SPEAKERS = new Set([
  '旁白',
  '拟声',
  '音效',
  '画外音',
  '字幕',
  'narration',
  'narrator',
  'sfx',
  'off-screen',
  'offscreen',
  'caption',
]);

function countVisualLength(text) {
  if (!text) return 0;
  let score = 0;
  for (const ch of String(text)) {
    // Count CJK characters as 1 unit, Latin chars as 0.35 unit for bubble readability sizing
    score += /[\u3000-\u9fff\uff00-\uffef]/.test(ch) ? 1 : 0.35;
  }
  return Math.ceil(score);
}

export function loadJsonFile(filePath) {
  const raw = fs.readFileSync(filePath, 'utf8');
  return JSON.parse(raw);
}

export function resolveCharacterBible(storyboard, storyboardPath, explicitBiblePath) {
  if (explicitBiblePath) {
    return {
      path: path.resolve(explicitBiblePath),
      data: loadJsonFile(path.resolve(explicitBiblePath)),
    };
  }
  if (storyboard?.characterBible && storyboardPath) {
    const resolved = path.resolve(path.dirname(storyboardPath), storyboard.characterBible);
    if (fs.existsSync(resolved)) {
      return { path: resolved, data: loadJsonFile(resolved) };
    }
  }
  if (storyboardPath) {
    const sibling = path.resolve(path.dirname(storyboardPath), 'character-bible.json');
    if (fs.existsSync(sibling)) {
      return { path: sibling, data: loadJsonFile(sibling) };
    }
  }
  return { path: null, data: null };
}

export function lintStoryboard(storyboard, bible = null) {
  const issues = [];
  const push = (severity, rule, shotId, message, suggestion) => {
    issues.push({ severity, rule, shotId, message, suggestion });
  };

  if (!storyboard || typeof storyboard !== 'object') {
    push('error', 'schema-required-fields', null, 'Storyboard must be a JSON object.', 'Provide a valid 8-field storyboard JSON object.');
    return finalizeReport(storyboard, bible, issues);
  }

  if (!storyboard.title || typeof storyboard.title !== 'string') {
    push('error', 'schema-required-fields', null, 'Missing top-level "title".', 'Add a concise chapter or scene title.');
  }

  if (!Array.isArray(storyboard.shots) || storyboard.shots.length === 0) {
    push('error', 'schema-required-fields', null, 'Missing or empty "shots" array.', 'Add at least one 8-field shot object.');
    return finalizeReport(storyboard, bible, issues);
  }

  const charMap = new Map();
  if (bible && Array.isArray(bible.characters)) {
    for (const c of bible.characters) {
      if (!c || !c.id) continue;
      charMap.set(c.id, c);
      if (!c.fixedTraits?.appearance || !c.fixedTraits?.outfit) {
        push(
          'warning',
          'character-fixed-traits',
          null,
          `Character "${c.id}" (${c.name || 'unnamed'}) is missing fixedTraits.appearance or fixedTraits.outfit.`,
          'Lock fixed visual anchors (hair, outfit, signature props) to prevent cross-panel face/clothes drift.'
        );
      }
    }
  }

  let sameCameraRun = 1;
  let prevCamera = null;

  storyboard.shots.forEach((shot, index) => {
    const expectedId = index + 1;
    const sid = shot?.shotId ?? expectedId;

    if (!shot || typeof shot !== 'object') {
      push('error', 'schema-required-fields', expectedId, `Shot at index ${index} is not an object.`, 'Use a structured shot object with all 8 fields.');
      return;
    }

    for (const field of REQUIRED_SHOT_FIELDS) {
      const val = shot[field];
      const missing =
        val === undefined ||
        val === null ||
        (typeof val === 'string' && val.trim().length === 0);
      if (missing) {
        push(
          'error',
          'schema-required-fields',
          sid,
          `Missing required 8-field property "${field}".`,
          `Fill "${field}" so every shot keeps source fidelity, visual clarity, and continuity.`
        );
      }
    }

    if (shot.shotId !== expectedId) {
      push(
        'error',
        'shot-sequence',
        sid,
        `Expected shotId ${expectedId}, found ${shot.shotId}.`,
        'Keep shotId strictly sequential (1, 2, 3...) with no gaps or duplicates.'
      );
    }

    if (!Array.isArray(shot.characters)) {
      push('error', 'schema-required-fields', sid, '"characters" must be an array of character IDs.', 'Use [] for empty scenery shots or ["char_id"] for character shots.');
    } else if (charMap.size > 0) {
      for (const cid of shot.characters) {
        if (!charMap.has(cid)) {
          push(
            'error',
            'character-bible-registered',
            sid,
            `Character ID "${cid}" is not defined in character-bible.json.`,
            `Register "${cid}" with fixedTraits in character-bible.json before generating panels.`
          );
        }
      }
    }

    // Rule: Single-action cramming detector
    if (typeof shot.singleAction === 'string') {
      const actionText = shot.singleAction.trim();
      const matchedSeq = SEQUENTIAL_ACTION_PATTERNS.some((re) => re.test(actionText));
      const clauseCount = actionText.split(/[，,；;。]/).filter((s) => s.trim().length > 2).length;
      if (matchedSeq || clauseCount >= 3) {
        push(
          'warning',
          'single-action-overloaded',
          sid,
          `singleAction may pack multiple sequential beats: "${actionText}".`,
          'Split sequential actions into separate shots (one decisive pose/moment per panel).'
        );
      }
    }

    // Rule: Source text pacing
    if (typeof shot.sourceText === 'string' && countVisualLength(shot.sourceText) > 150) {
      push(
        'warning',
        'source-text-pacing',
        sid,
        `sourceText is dense (${shot.sourceText.length} chars) for a single comic shot.`,
        'Consider splitting dense narrative paragraphs across 2–3 shots for cleaner visual pacing.'
      );
    }

    // Rule: Dialogue readability & speaker attribution
    if (!Array.isArray(shot.dialogue)) {
      push('error', 'schema-required-fields', sid, '"dialogue" must be an array (use [] for silent panels).', 'Format each line as { "speaker": "...", "type": "speech", "text": "..." }.');
    } else {
      if (shot.dialogue.length > 3) {
        push(
          'warning',
          'dialogue-bubble-count',
          sid,
          `Panel has ${shot.dialogue.length} dialogue/text bubbles (recommended <= 3).`,
          'Split long exchanges across multiple panels to keep bubble reading order clean.'
        );
      }
      let totalPanelUnits = 0;
      const presentNames = new Set();
      if (Array.isArray(shot.characters)) {
        for (const cid of shot.characters) {
          presentNames.add(String(cid).toLowerCase());
          const c = charMap.get(cid);
          if (c) {
            if (c.name) presentNames.add(c.name.toLowerCase());
            if (Array.isArray(c.aliases)) {
              c.aliases.forEach((a) => presentNames.add(String(a).toLowerCase()));
            }
          }
        }
      }

      for (const item of shot.dialogue) {
        if (!item || typeof item !== 'object' || !item.speaker || !item.text) {
          push('error', 'schema-required-fields', sid, 'Each dialogue item requires both "speaker" and "text".', 'Add explicit speaker attribution to prevent misattributed bubbles.');
          continue;
        }
        const units = countVisualLength(item.text);
        totalPanelUnits += units;
        if (units > 38) {
          push(
            'warning',
            'dialogue-bubble-length',
            sid,
            `Bubble by "${item.speaker}" is long (~${units} CJK-eq chars): "${item.text.slice(0, 28)}...".`,
            'Trim single bubbles under ~36 Chinese chars (or split into two bubbles/shots) so mobile readers can read clearly.'
          );
        }
        const dtype = item.type || 'speech';
        const speakerNorm = String(item.speaker).trim().toLowerCase();
        if (
          charMap.size > 0 &&
          (dtype === 'speech' || dtype === 'thought') &&
          !NARRATION_SPEAKERS.has(speakerNorm) &&
          !presentNames.has(speakerNorm)
        ) {
          push(
            'warning',
            'dialogue-speaker-present',
            sid,
            `Speaker "${item.speaker}" is not listed in shot.characters [${(shot.characters || []).join(', ')}].`,
            'Add the speaker to shot.characters or mark type as "narration" / speaker as "画外音" if off-screen.'
          );
        }
      }

      if (totalPanelUnits > 64) {
        push(
          'warning',
          'dialogue-panel-overload',
          sid,
          `Combined panel text (~${totalPanelUnits} CJK-eq chars) may overcrowd the artwork.`,
          'Move part of the dialogue or narration to an adjacent reaction/establishing shot.'
        );
      }
    }

    // Rule: Continuity check quality
    if (typeof shot.continuityCheck === 'string') {
      const cc = shot.continuityCheck.trim();
      if (index > 0 && (cc.length < 6 || VAGUE_CONTINUITY_VALUES.has(cc.toLowerCase()))) {
        push(
          'warning',
          'continuity-anchor-detail',
          sid,
          `continuityCheck is too brief/vague: "${cc}".`,
          'Explicitly note what carries over from the previous shot (location, left/right positions, outfit, prop ownership).'
        );
      }
    }

    // Rule: Camera framing variety
    const camNorm = typeof shot.cameraShot === 'string' ? shot.cameraShot.trim().toLowerCase() : '';
    if (camNorm && camNorm === prevCamera) {
      sameCameraRun += 1;
      if (sameCameraRun === 3) {
        push(
          'info',
          'camera-monotony',
          sid,
          `3 consecutive shots repeat the same framing ("${shot.cameraShot}").`,
          'Vary framing (e.g. wide → medium → close-up / detail shot) to strengthen visual rhythm.'
        );
      }
    } else {
      sameCameraRun = 1;
      prevCamera = camNorm;
    }
  });

  return finalizeReport(storyboard, bible, issues);
}

function finalizeReport(storyboard, bible, issues) {
  const errors = issues.filter((i) => i.severity === 'error').length;
  const warnings = issues.filter((i) => i.severity === 'warning').length;
  const infos = issues.filter((i) => i.severity === 'info').length;
  const score = Math.max(0, 100 - errors * 20 - warnings * 6 - infos * 2);

  return {
    title: storyboard?.title || 'Untitled Storyboard',
    shotCount: Array.isArray(storyboard?.shots) ? storyboard.shots.length : 0,
    characterCount: Array.isArray(bible?.characters) ? bible.characters.length : 0,
    passed: errors === 0,
    score,
    summary: { errors, warnings, infos },
    issues,
  };
}
