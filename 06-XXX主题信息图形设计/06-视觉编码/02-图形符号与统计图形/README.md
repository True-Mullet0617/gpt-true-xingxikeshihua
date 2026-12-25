# 图形符号与统计图形

[奶酪插画原板](奶酪插画原板.png) · [中央竖刀](曼彻格与竖刀.png) · [选定的标题字](标题A.png) · [原板引用位置](../../04-基础数据集构建/01-规范化数据表/图像引用.csv)

## 奶瓶怎样数

每 1 kg 成品使用的原料乳以 kg 表示。按 [ISOTYPE 图符重复](../../../03-ISOTYPE信息图/README.md)的方法，保持外形与尺寸固定。1 满瓶代表 2.5 kg。每行从同一起点向右累加，末瓶按余量占一瓶的比例自下而上填色。瓶颈收窄，填色高度是示意刻度，读数以标出的估值为准。

例子取孔泰。10.3 ÷ 2.5 = 4.12，所以排 4 个整瓶和 1 个填入 12% 的末瓶。罗克福在 1 个整瓶后，末瓶红色到 76%，橙色再到 92%，浅米色余部不表示用量。核对[八行分量](奶瓶分量.csv)。

## 重开 RAWGraphs 探索稿

先下载工程，在 [RAWGraphs](https://app.rawgraphs.io/) 中打开，或导入 [UTF-8 宽表](cheese-rawgraphs.csv) 后按下表连接。宽表用于出图，完整出处见 [03](../../03-数据搜集/数据来源清单.md)。

| 工程与预览 | 映射 | 读数 |
|---|---|---|
| [冲积图](RAWGraphs/01-alluvial.rawgraphs) · [SVG](RAWGraphs/01-alluvial.svg) | Steps 依次为 milk_group、process_group、chart_cheese，Size 为 case_weight 求和 | 1080 × 365。每款权重 1，合计 8，带宽代表案例数 |
| [用奶量](RAWGraphs/02-milk-usage.rawgraphs) · [SVG](RAWGraphs/02-milk-usage.svg) | Bars 为 chart_cheese，Size 为 milk_kg_chart | 488 × 334，kg/kg。罗克福示意值 4.6，海报保留范围 |
| [熟成](RAWGraphs/03-maturation.rawgraphs) · [SVG](RAWGraphs/03-maturation.svg) | Bars 为 chart_cheese，Size 为 maturation_days_chart | 488 × 334，参考天数。鲜制标 0，曼彻格取小轮 30 天 |

两张条形图均水平，按 CSV 原顺序，Color 为 milk_group，Size 逐款求和，每款只一行。熟成门槛与最早上市月龄并存。早期图表的排序、色彩和单位与主海报分开使用。

在此目录运行 `node make-rawgraphs-projects.mjs` 可从 CSV 重建三个工程。更换数据后需在应用中重新导出 SVG。图中 † 表示乳坊实例，‡ 表示通用切达代理。
