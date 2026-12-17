# AI 漫画画风选型与提示词词库指南

不同小说题材对应的镜头节奏、阴影反差与角色辨识锚点差异极大。以下整理了 7 套本工具包内置的 `--style` 画风预设与实操建议；如需直观对比 **66 款原创漫画画风实拍样张**，可访问 [漫页 Studio 画风图鉴](https://manye.cc/comic-styles)。

| CLI 预设键 | 画风方向 | 适用题材 | 构图与一致性要点 | 在线画风样张 |
| --- | --- | --- | --- | --- |
| `healing` | 治愈系温暖手绘条漫 | 都市日常、萌宠、情感治愈 | 低饱和暖色、干净圆润线条、用高辨识外衣主色锁住主角 | [治愈画风专题](https://manye.cc/comic-styles/healing) |
| `gufeng` | 国风古装水墨/赛璐璐 | 仙侠、武侠、宫廷、古言 | 严格锁定发冠/步摇/交领方向与主袍色，负向词排除现代服饰 | [古风画风专题](https://manye.cc/comic-styles/gufeng) |
| `suspense` | 都市悬疑高对比漫 | 规则怪谈、推理、惊悚 | 冷暖硬光对比、大面积阴影留白、多用斜角与过肩镜头 | [悬疑画风专题](https://manye.cc/comic-styles/horror) |
| `romance` | 都市言情精致彩漫 | 现代甜宠、校园、职场恋 | 柔和逆光与眼神高光、中近景占比高、注意服装细节连贯 | [言情画风专题](https://manye.cc/comic-styles/romance) |
| `stickman` | 极简爆款火柴人漫 | 小说推文、职场吐槽、科普 | 用 1 个亮色标志配件（如红领带/眼镜）区分人物，金句短气泡 | [火柴人画风专题](https://manye.cc/comic-styles/stickman) |
| `webtoon` | 通用全彩竖屏条漫 | 综合网文改编、奇幻、都市 | 留足画面上方气泡呼吸空间，适配手机竖屏下滑阅读 | [全部 66 款画风](https://manye.cc/comic-styles) |
| `manga-bw` | 经典黑白网点日漫 | 热血少年、强节奏分格 | 钢笔线稿 + 网点阴影 + 速度线，负向词明确排除色彩渲染 | [全部 66 款画风](https://manye.cc/comic-styles) |

## 在 CLI 中切换画风编译提示词

```bash
# 编译为古风英文 Midjourney 提示词
node bin/storyboard-kit.mjs compile examples/03-ancient-inn/storyboard.json --style gufeng --lang en --target midjourney

# 编译为火柴人 9:16 竖屏提示词
node bin/storyboard-kit.mjs compile examples/04-stickman-explainer/storyboard.json --style stickman --ar 9:16

# 导出为 ComfyUI 节点可用的结构化 JSON
node bin/storyboard-kit.mjs compile examples/01-fridge-monster/storyboard.json --style healing --lang en --target comfyui --out comfy-prompts.json
```

更多关于小说推文改编与多风格选型实践，可查阅 [漫页小说推文专题](https://manye.cc/features/novel-promotion) 与 [漫画创作教程中心](https://manye.cc/learn)。
