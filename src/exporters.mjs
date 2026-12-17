function escapeMdCell(value) {
  return String(value ?? '')
    .replace(/\r?\n/g, '<br>')
    .replace(/\|/g, '\\|');
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  if (/[",\r\n]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

function formatDialogue(dialogue) {
  if (!Array.isArray(dialogue) || dialogue.length === 0) return '无';
  return dialogue
    .map((d) => {
      if (d.type === 'sfx') return `【拟声】${d.text}`;
      if (d.type === 'narration') return `【旁白】${d.text}`;
      if (d.type === 'thought') return `${d.speaker}（内心）：“${d.text}”`;
      return `${d.speaker}：“${d.text}”`;
    })
    .join(' / ');
}

export function exportToMarkdown(storyboard, bible = null) {
  const lines = [];
  lines.push(`# ${storyboard.title}｜8 字段漫画分镜表`);
  lines.push('');
  if (storyboard.genre || storyboard.stylePreset) {
    lines.push(
      `> 题材：${storyboard.genre || '未指定'} ｜ 推荐画风：${storyboard.stylePreset || 'webtoon'} ｜ 画幅：${storyboard.aspectRatio || '3:4'}`
    );
    lines.push('');
  }

  if (bible && Array.isArray(bible.characters) && bible.characters.length > 0) {
    lines.push('## 角色设定卡（固定特征锁定）');
    lines.push('');
    lines.push('| 角色 ID | 名称 | 固定外貌与发型 | 固定服装 | 标志道具 |');
    lines.push('| --- | --- | --- | --- | --- |');
    for (const c of bible.characters) {
      const t = c.fixedTraits || {};
      const app = [t.ageGender, t.hair, t.appearance].filter(Boolean).join('；');
      const props = Array.isArray(t.signatureProps) ? t.signatureProps.join('、') : '—';
      lines.push(
        `| \`${escapeMdCell(c.id)}\` | ${escapeMdCell(c.name)} | ${escapeMdCell(app)} | ${escapeMdCell(t.outfit)} | ${escapeMdCell(props)} |`
      );
    }
    lines.push('');
  }

  lines.push('## 分镜脚本（8 字段）');
  lines.push('');
  lines.push('| 镜头 | 原文依据 | 叙事目的 | 景别与视角 | 出场角色 | 单镜核心动作 | 对白与旁白 | 连续性检查 |');
  lines.push('| --- | --- | --- | --- | --- | --- | --- | --- |');

  for (const s of storyboard.shots || []) {
    lines.push(
      `| ${s.shotId} | ${escapeMdCell(s.sourceText)} | ${escapeMdCell(s.narrativeGoal)} | ${escapeMdCell(s.cameraShot)} | ${escapeMdCell((s.characters || []).join(', ') || '—')} | ${escapeMdCell(s.singleAction)} | ${escapeMdCell(formatDialogue(s.dialogue))} | ${escapeMdCell(s.continuityCheck)} |`
    );
  }
  lines.push('');
  return lines.join('\n');
}

export function exportToCsv(storyboard) {
  const headers = [
    '镜头编号',
    '原文依据',
    '叙事目的',
    '景别与视角',
    '出场角色',
    '剧情状态',
    '单镜核心动作',
    '对白与旁白',
    '连续性检查',
  ];
  const rows = [headers.map(escapeCsvCell).join(',')];

  for (const s of storyboard.shots || []) {
    rows.push(
      [
        s.shotId,
        s.sourceText,
        s.narrativeGoal,
        s.cameraShot,
        (s.characters || []).join('; '),
        s.sceneState || '',
        s.singleAction,
        formatDialogue(s.dialogue),
        s.continuityCheck,
      ]
        .map(escapeCsvCell)
        .join(',')
    );
  }
  // Include UTF-8 BOM for clean Excel opening with Chinese characters
  return '\uFEFF' + rows.join('\n') + '\n';
}

export function exportCompiledMarkdown(compiled) {
  const lines = [];
  lines.push(`# ${compiled.title}｜编译后绘图提示词清单`);
  lines.push('');
  lines.push(`- **画风预设**：${compiled.styleName} (\`${compiled.stylePreset}\`)`);
  lines.push(`- **画幅比例**：\`${compiled.aspectRatio}\` ｜ **目标引擎**：\`${compiled.target}\``);
  lines.push(`- **画风样张参考**：${compiled.styleGalleryUrl}`);
  lines.push('');

  for (const shot of compiled.shots) {
    lines.push(`## Shot #${shot.shotId} · ${shot.cameraShot}`);
    lines.push(`- **叙事目的**：${shot.narrativeGoal}`);
    lines.push(`- **对白 / 字幕标注**：${shot.dialogueNote}`);
    if (shot.referenceImages.length > 0) {
      lines.push(`- **参考图**：${shot.referenceImages.join(', ')}`);
    }
    lines.push('');
    lines.push('**Positive Prompt**');
    lines.push('```text');
    lines.push(shot.positive);
    lines.push('```');
    lines.push('**Negative / Anti-Drift Prompt**');
    lines.push('```text');
    lines.push(shot.negative);
    lines.push('```');
    lines.push('');
  }
  return lines.join('\n');
}
