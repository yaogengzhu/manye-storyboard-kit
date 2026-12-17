#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import process from 'node:process';
import { lintStoryboard, loadJsonFile, resolveCharacterBible } from '../src/linter.mjs';
import { compileStoryboardPrompts, STYLE_PRESETS } from '../src/compiler.mjs';
import { exportCompiledMarkdown, exportToCsv, exportToMarkdown } from '../src/exporters.mjs';

const HELP = `
Manye Storyboard Kit CLI (v1.0.0)
Open-source 8-field comic storyboard linter, prompt compiler & exporter.

Usage:
  storyboard-kit lint <storyboard.json> [--bible <character-bible.json>] [--json] [--strict]
  storyboard-kit compile <storyboard.json> [--style <preset>] [--lang zh|en] [--target generic|midjourney|flux|comfyui] [--out <file>]
  storyboard-kit export <storyboard.json> --format md|csv [--out <file>]
  storyboard-kit init <target-dir>
  storyboard-kit styles

Style presets:
  ${Object.keys(STYLE_PRESETS).join(', ')}

Online Workbench & Guides:
  Interactive Demo: https://yaogengzhu.github.io/manye-storyboard-kit/
  Manye Studio:     https://manye.cc/
`;

function parseArgs(argv) {
  const positionals = [];
  const flags = {};
  for (let i = 0; i < argv.length; i += 1) {
    const arg = argv[i];
    if (arg.startsWith('--')) {
      const key = arg.slice(2);
      const next = argv[i + 1];
      if (next && !next.startsWith('--')) {
        flags[key] = next;
        i += 1;
      } else {
        flags[key] = true;
      }
    } else {
      positionals.push(arg);
    }
  }
  return { command: positionals[0], target: positionals[1], flags };
}

function printLintReport(report, filePath) {
  const badge = report.passed ? 'PASS' : 'FAIL';
  console.log(`\n[${badge}] ${report.title} (${filePath})`);
  console.log(
    `Score: ${report.score}/100 | Shots: ${report.shotCount} | Characters: ${report.characterCount} | Errors: ${report.summary.errors} | Warnings: ${report.summary.warnings} | Info: ${report.summary.infos}`
  );
  if (report.issues.length === 0) {
    console.log('✓ All 8-field, character-bible, dialogue, and continuity checks passed.\n');
    return;
  }
  console.log('');
  for (const issue of report.issues) {
    const loc = issue.shotId ? `Shot #${issue.shotId}` : 'Global';
    console.log(`  ${issue.severity.toUpperCase().padEnd(7)} [${issue.rule}] (${loc}): ${issue.message}`);
    if (issue.suggestion) {
      console.log(`          -> ${issue.suggestion}`);
    }
  }
  console.log('');
}

function scaffoldProject(targetDir) {
  const absDir = path.resolve(targetDir);
  fs.mkdirSync(absDir, { recursive: true });

  const biblePath = path.join(absDir, 'character-bible.json');
  const boardPath = path.join(absDir, 'storyboard.json');

  const starterBible = {
    version: '1.0',
    project: '新章节分镜项目',
    artStyle: 'webtoon',
    characters: [
      {
        id: 'protagonist',
        name: '主角名',
        aliases: ['我'],
        role: 'protagonist',
        fixedTraits: {
          ageGender: '24岁女性',
          hair: '齐肩黑发，微卷刘海',
          appearance: '清秀五官，柔和眉眼',
          outfit: '焦糖色针织开衫、米白内搭、深蓝直筒牛仔裤',
          signatureProps: ['帆布托特包'],
          colorPalette: ['#D97724', '#F5F0E6', '#2B4162'],
        },
        promptTag: '24yo East Asian woman, shoulder-length black hair with soft bangs, caramel knit cardigan over cream top, dark blue straight jeans',
        negativeTraits: ['wrong hair color', 'changing cardigan color'],
      },
    ],
  };

  const starterBoard = {
    version: '1.0',
    title: '第 1 场：示例开场',
    genre: 'slice-of-life',
    stylePreset: 'webtoon',
    aspectRatio: '3:4',
    characterBible: './character-bible.json',
    shots: [
      {
        shotId: 1,
        sourceText: '她推开旧书店木门，风铃轻响，阳光刚好落在柜台的牛皮笔记本上。',
        narrativeGoal: '建立场景空间与核心道具',
        cameraShot: '全景（门口向室内俯拍）',
        characters: ['protagonist'],
        sceneState: '手扶木门把手，神情略带好奇，午后斜射暖光',
        singleAction: '主角推开木门停步望向书店柜台',
        dialogue: [
          { speaker: '拟声', type: 'sfx', text: '叮铃——' },
        ],
        continuityCheck: '开场首镜：建立旧书店木门、午后暖光与柜台牛皮本的位置关系。',
      },
      {
        shotId: 2,
        sourceText: '“请问，这本是昨天留下的吗？”她指着牛皮本轻声问。',
        narrativeGoal: '引出核心疑问与对话',
        cameraShot: '中近景（柜台侧视角）',
        characters: ['protagonist'],
        sceneState: '站在柜台前微微前倾，右手指向柜台上的牛皮本',
        singleAction: '主角指向柜台上的牛皮笔记本发问',
        dialogue: [
          { speaker: '主角名', type: 'speech', text: '请问，这本是昨天留下的吗？' },
        ],
        continuityCheck: '延续第 1 镜旧书店暖光环境与主角焦糖色开衫，牛皮本仍在柜台中央。',
      },
    ],
  };

  fs.writeFileSync(biblePath, JSON.stringify(starterBible, null, 2) + '\n', 'utf8');
  fs.writeFileSync(boardPath, JSON.stringify(starterBoard, null, 2) + '\n', 'utf8');
  console.log(`✓ Initialized storyboard project in ${absDir}`);
  console.log(`  - ${biblePath}`);
  console.log(`  - ${boardPath}`);
  console.log(`\nNext step:\n  node bin/storyboard-kit.mjs lint ${path.relative(process.cwd(), boardPath)}`);
}

function main() {
  const { command, target, flags } = parseArgs(process.argv.slice(2));

  if (!command || command === 'help' || flags.help) {
    console.log(HELP.trim());
    return;
  }

  if (command === 'styles') {
    console.log('\nAvailable Style Presets:\n');
    for (const [key, preset] of Object.entries(STYLE_PRESETS)) {
      console.log(`  ${key.padEnd(10)} | ${preset.nameZh} (${preset.nameEn})`);
      console.log(`             | Gallery: ${preset.galleryUrl}`);
    }
    console.log('');
    return;
  }

  if (command === 'init') {
    if (!target) {
      console.error('Error: please specify a target directory, e.g. storyboard-kit init ./chapter-01');
      process.exit(1);
    }
    scaffoldProject(target);
    return;
  }

  if (!target) {
    console.error(`Error: command "${command}" requires a storyboard JSON path.`);
    process.exit(1);
  }

  const absStoryboard = path.resolve(target);
  const storyboard = loadJsonFile(absStoryboard);
  const { data: bible } = resolveCharacterBible(storyboard, absStoryboard, flags.bible);

  if (command === 'lint') {
    const report = lintStoryboard(storyboard, bible);
    if (flags.json) {
      console.log(JSON.stringify(report, null, 2));
    } else {
      printLintReport(report, target);
    }
    const failed = !report.passed || (flags.strict && report.summary.warnings > 0);
    process.exit(failed ? 1 : 0);
  }

  if (command === 'compile') {
    const compiled = compileStoryboardPrompts(storyboard, bible, {
      style: flags.style,
      lang: flags.lang || 'zh',
      target: flags.target || 'generic',
      aspectRatio: flags.ar,
    });
    const output =
      flags.target === 'comfyui' || flags.json
        ? JSON.stringify(compiled, null, 2) + '\n'
        : exportCompiledMarkdown(compiled);
    if (flags.out) {
      fs.writeFileSync(path.resolve(flags.out), output, 'utf8');
      console.log(`✓ Compiled prompts written to ${flags.out}`);
    } else {
      process.stdout.write(output);
    }
    return;
  }

  if (command === 'export') {
    const format = flags.format || 'md';
    const output = format === 'csv' ? exportToCsv(storyboard) : exportToMarkdown(storyboard, bible);
    if (flags.out) {
      fs.writeFileSync(path.resolve(flags.out), output, 'utf8');
      console.log(`✓ Exported ${format.toUpperCase()} to ${flags.out}`);
    } else {
      process.stdout.write(output);
    }
    return;
  }

  console.error(`Unknown command: ${command}\nRun "storyboard-kit help" for usage.`);
  process.exit(1);
}

main();
