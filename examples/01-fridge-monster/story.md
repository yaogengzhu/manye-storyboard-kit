# 示例 01：深夜冰箱里的小怪兽（都市治愈 / 轻奇幻）

> 本示例配有真实角色定妆三视图（[女主参考图](../../assets/fridge-girl-ref.webp)、[小怪兽参考图](../../assets/fridge-monster-ref.webp)）与成品连续漫画样张（[成品页](../../assets/fridge-comic-page.webp)），演示「固定特征锁定 → 八字段拆镜 → 连续性检查 → 提示词编译」完整链路。

## 原文片段

搬家第三天深夜，我打开冰箱，看见一只拳头大、长着两只软角的小怪兽正盘腿坐在冷藏格里。我顺手抄起灶台上的橙色锅铲指着它，让它解释。

它不紧不慢地从冷藏格里拽出一根发着淡蓝微光的半透明细线，嚼了两口说：“你白天想跟同事说，别把所有活都推给你。”

我愣住了。它接着又从透明小书包里掏出一团粉色棉花糖似的云：“没说，攒成这个了。还有，你妈问你最近好不好，你说挺好。其实想她了。”

## 配套文件

- 角色定妆卡：[character-bible.json](./character-bible.json)
- 8 字段分镜脚本：[storyboard.json](./storyboard.json)

## 命令行快速体验

```bash
# 1. 连续性与分镜质量体检
node ../../bin/storyboard-kit.mjs lint storyboard.json

# 2. 编译为中文 / 英文绘图提示词
node ../../bin/storyboard-kit.mjs compile storyboard.json --style healing
node ../../bin/storyboard-kit.mjs compile storyboard.json --style healing --lang en --target midjourney

# 3. 导出为飞书 / Excel 可导入的 CSV 或 Markdown 分镜表
node ../../bin/storyboard-kit.mjs export storyboard.json --format csv --out storyboard.csv
```
