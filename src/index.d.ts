export interface DialogueItem {
  type?: 'speech' | 'thought' | 'narration' | 'sfx';
  speaker: string;
  text: string;
}

export interface StoryboardShot {
  shotId: number;
  sourceText: string;
  narrativeGoal: string;
  cameraShot: string;
  characters: string[];
  sceneState?: string;
  singleAction: string;
  dialogue: DialogueItem[];
  continuityCheck: string;
}

export interface StoryboardDocument {
  title: string;
  genre?: string;
  stylePreset?: string;
  aspectRatio?: string;
  characterBible?: string;
  shots: StoryboardShot[];
}

export interface CharacterFixedTraits {
  ageGender?: string;
  hair?: string;
  appearance?: string;
  outfit?: string;
  signatureProps?: string[];
}

export interface CharacterEntry {
  id: string;
  name: string;
  promptTag?: string;
  referenceImage?: string;
  fixedTraits?: CharacterFixedTraits;
  negativeTraits?: string[];
}

export interface CharacterBible {
  characters: CharacterEntry[];
}

export interface LintIssue {
  severity: 'error' | 'warning' | 'info';
  rule: string;
  shotId: number | null;
  message: string;
  suggestion: string;
}

export interface LintReport {
  title: string;
  shotCount: number;
  characterCount: number;
  passed: boolean;
  score: number;
  summary: {
    errors: number;
    warnings: number;
    infos: number;
  };
  issues: LintIssue[];
}

export interface StylePreset {
  nameZh: string;
  nameEn: string;
  zh: string;
  en: string;
  negative: string;
  galleryUrl: string;
}

export interface CompileOptions {
  style?: string;
  lang?: 'zh' | 'en';
  target?: 'generic' | 'midjourney' | 'flux' | 'comfyui';
  aspectRatio?: string;
}

export interface CompiledShot {
  shotId: number;
  cameraShot: string;
  narrativeGoal: string;
  target: string;
  stylePreset: string;
  aspectRatio: string;
  positive: string;
  negative: string;
  dialogueNote: string;
  referenceImages: string[];
}

export interface CompiledStoryboard {
  title: string;
  stylePreset: string;
  styleName: string;
  styleGalleryUrl: string;
  aspectRatio: string;
  target: string;
  lang: 'zh' | 'en';
  shots: CompiledShot[];
}

export declare const STYLE_PRESETS: Record<string, StylePreset>;
export declare function loadJsonFile(filePath: string): unknown;
export declare function resolveCharacterBible(
  storyboard: StoryboardDocument,
  storyboardPath?: string,
  explicitBiblePath?: string,
): { path: string | null; data: CharacterBible | null };
export declare function lintStoryboard(
  storyboard: StoryboardDocument,
  bible?: CharacterBible | null,
): LintReport;
export declare function compileStoryboardPrompts(
  storyboard: StoryboardDocument,
  bible?: CharacterBible | null,
  options?: CompileOptions,
): CompiledStoryboard;
export declare function exportToMarkdown(
  storyboard: StoryboardDocument,
  bible?: CharacterBible | null,
): string;
export declare function exportToCsv(storyboard: StoryboardDocument): string;
export declare function exportCompiledMarkdown(compiled: CompiledStoryboard): string;
