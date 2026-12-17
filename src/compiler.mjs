export const STYLE_PRESETS = {
  healing: {
    nameZh: '治愈系温暖手绘条漫',
    nameEn: 'Warm Healing Hand-Drawn Webtoon',
    zh: '治愈系温暖手绘漫画，柔和自然光，干净圆润线条，低饱和暖色调，清晰分镜构图',
    en: 'warm healing hand-drawn comic illustration, clean ink outlines, soft pastel lighting, cozy atmosphere, consistent character design',
    negative: 'extra limbs, distorted hands, inconsistent outfit, wrong hair length, cluttered text, blurry speech bubble, watermark',
    galleryUrl: 'https://manye.cc/comic-styles/healing',
  },
  gufeng: {
    nameZh: '国风古装仙侠/武侠漫',
    nameEn: 'Chinese Gufeng Ink & Cel-Shaded Manhua',
    zh: '国风古装漫画，精致线稿，水墨与赛璐璐结合，大气光影层次，传统服饰纹样严谨',
    en: 'Chinese gufeng manhua style, crisp ink lineart with delicate watercolor shading, traditional hanfu folds, atmospheric lantern lighting',
    negative: 'modern clothing, modern objects, deformed fingers, inconsistent robe color, low-res face, messy typography',
    galleryUrl: 'https://manye.cc/comic-styles/gufeng',
  },
  suspense: {
    nameZh: '都市悬疑/惊悚高对比漫',
    nameEn: 'Urban Suspense High-Contrast Graphic Novel',
    zh: '都市悬疑漫画风格，高对比冷暖光影，硬朗阴影线条，强镜头压迫感，电影级构图',
    en: 'urban suspense graphic novel style, dramatic chiaroscuro lighting, sharp shadows, cinematic thriller framing, moody palette',
    negative: 'bright cartoon colors, cheerful smiling face, deformed anatomy, inconsistent props, unreadable text',
    galleryUrl: 'https://manye.cc/comic-styles/horror',
  },
  romance: {
    nameZh: '都市言情精致彩漫',
    nameEn: 'Modern Romance Polished Color Webtoon',
    zh: '都市言情精致条漫，柔和逆光与眼神高光，细腻五官与发丝质感，清透电影色彩',
    en: 'modern romance webtoon style, luminous rim lighting, expressive eyes, clean soft cel shading, refined modern fashion',
    negative: 'harsh distorted shadows, inconsistent face proportions, outfit drift, extra fingers, garbled lettering',
    galleryUrl: 'https://manye.cc/comic-styles/romance',
  },
  stickman: {
    nameZh: '爆款火柴人极简推文漫',
    nameEn: 'Minimalist Expressive Stickman Comic',
    zh: '高辨识度极简火柴人漫画，粗细统一黑色手绘线条，纯白或淡彩背景，夸张幽默表情与清晰道具符号',
    en: 'expressive minimalist stickman comic style, bold clean black ink lines, clean light background, exaggerated comedic expressions, clear visual props',
    negative: 'photorealistic skin, overly complex background, messy sketchy noise, unreadable speech text',
    galleryUrl: 'https://manye.cc/comic-styles/stickman',
  },
  webtoon: {
    nameZh: '通用全彩竖屏条漫',
    nameEn: 'Standard Full-Color Vertical Webtoon',
    zh: '现代全彩条漫风格，清晰干净线稿，明快赛璐璐上色，留出顶部对白气泡空间',
    en: 'modern full-color Korean/Chinese webtoon style, clean lineart, vibrant cel shading, clear composition with upper breathing room for dialogue bubbles',
    negative: 'extra limbs, mismatched clothes, face drift, overlapping messy text, watermark',
    galleryUrl: 'https://manye.cc/comic-styles',
  },
  'manga-bw': {
    nameZh: '经典黑白网点日漫',
    nameEn: 'Classic Black-and-White Screentone Manga',
    zh: '经典黑白漫画，钢笔蘸水线稿，细腻网点纸阴影，纯黑白高对比，速度线与情绪留白',
    en: 'classic black and white Japanese manga panel, crisp G-pen ink lineart, screentone shading, dramatic contrast, no color',
    negative: 'color, painterly blur, messy gray mud, deformed hands, inconsistent character hair',
    galleryUrl: 'https://manye.cc/comic-styles',
  },
};

function buildCharacterPromptBlock(character, lang) {
  if (!character) return '';
  if (lang === 'en' && character.promptTag) {
    return `${character.name} (${character.promptTag})`;
  }
  const traits = character.fixedTraits || {};
  const parts = [
    traits.ageGender,
    traits.hair,
    traits.appearance,
    traits.outfit,
    Array.isArray(traits.signatureProps) && traits.signatureProps.length > 0
      ? (lang === 'en' ? `carrying ${traits.signatureProps.join(', ')}` : `随身特征：${traits.signatureProps.join('、')}`)
      : null,
  ].filter(Boolean);
  return `${character.name}（${parts.join(lang === 'en' ? ', ' : '，')}）`;
}

export function compileStoryboardPrompts(storyboard, bible = null, options = {}) {
  const styleKey = options.style || storyboard.stylePreset || 'webtoon';
  const preset = STYLE_PRESETS[styleKey] || STYLE_PRESETS.webtoon;
  const lang = options.lang === 'en' ? 'en' : 'zh';
  const target = options.target || 'generic';
  const aspectRatio = options.aspectRatio || storyboard.aspectRatio || '3:4';

  const charMap = new Map();
  if (bible && Array.isArray(bible.characters)) {
    for (const c of bible.characters) {
      if (c?.id) charMap.set(c.id, c);
    }
  }

  const compiledShots = (storyboard.shots || []).map((shot) => {
    const appearing = (shot.characters || []).map((cid) => charMap.get(cid)).filter(Boolean);
    const charDescriptions = appearing.map((c) => buildCharacterPromptBlock(c, lang));
    const negativeExtras = appearing.flatMap((c) => c.negativeTraits || []);
    const negative = Array.from(new Set([...preset.negative.split(', '), ...negativeExtras])).join(', ');

    const dialogueNote =
      Array.isArray(shot.dialogue) && shot.dialogue.length > 0
        ? shot.dialogue
            .map((d) => `[${d.type === 'sfx' ? 'SFX' : d.speaker}] ${d.text}`)
            .join(' | ')
        : lang === 'en'
          ? 'Silent panel (no dialogue bubble)'
          : '无对白静音镜头';

    let positive;
    if (lang === 'en') {
      const sections = [
        `Comic panel, ${shot.cameraShot}`,
        charDescriptions.length > 0 ? `Characters (locked traits): ${charDescriptions.join('; ')}` : 'No characters, environment focus',
        `Action: ${shot.singleAction}`,
        shot.sceneState ? `Scene state & expression: ${shot.sceneState}` : null,
        `Continuity anchor: ${shot.continuityCheck}`,
        `Style: ${preset.en}`,
      ].filter(Boolean);
      positive = sections.map((s) => s.replace(/[.。]+$/, '')).join('. ');
    } else {
      const sections = [
        `漫画单镜，景别与视角：${shot.cameraShot}`,
        charDescriptions.length > 0 ? `出场角色（锁定外观特征）：${charDescriptions.join('；')}` : '纯场景镜头，无人物出场',
        `核心单一动作：${shot.singleAction}`,
        shot.sceneState ? `当前表情/光影/剧情状态：${shot.sceneState}` : null,
        `连续性约束：${shot.continuityCheck}`,
        `画风要求：${preset.zh}`,
      ].filter(Boolean);
      positive = sections.map((s) => s.replace(/[.。]+$/, '')).join('。') + '。';
    }

    if (target === 'midjourney') {
      positive = `${positive} --ar ${aspectRatio} --style raw`;
    }

    return {
      shotId: shot.shotId,
      cameraShot: shot.cameraShot,
      narrativeGoal: shot.narrativeGoal,
      target,
      stylePreset: styleKey,
      aspectRatio,
      positive,
      negative,
      dialogueNote,
      referenceImages: appearing.map((c) => c.referenceImage).filter(Boolean),
    };
  });

  return {
    title: storyboard.title,
    stylePreset: styleKey,
    styleName: lang === 'en' ? preset.nameEn : preset.nameZh,
    styleGalleryUrl: preset.galleryUrl,
    aspectRatio,
    target,
    lang,
    shots: compiledShots,
  };
}
