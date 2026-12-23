# ResultOfRWM

**最新汇报：2026-12-23** · [六任务统一模型结果](https://iairplane.github.io/ResultOfRWM/reports/2026-12-23/)


HumanoidBench 31 个环境的完整结果：DR.Q 四方法与 WIMLE 五方法，共 279 组训练、558 项百回合评估、62 张训练曲线和 558 段代表视频。

[在线查看结果](https://iairplane.github.io/ResultOfRWM/)

首页可切换 backbone、验证集选点或训练终点，以及平均回报、CVaR10、官方达标率。表格提供 Excel 与 CSV 下载；两个详细结果页提供逐任务曲线和同场景代表视频。

- [全部结果](https://iairplane.github.io/ResultOfRWM/)
- [DR.Q 四方法与视频](https://iairplane.github.io/ResultOfRWM/drq.html)
- [WIMLE 五方法与视频](https://iairplane.github.io/ResultOfRWM/wimle/)
- [完整 Excel](data/RWM_ALL_RESULTS_20261217.xlsx)

按验证集选点、在独立 100 回合上测试后，DR.Q 有 26/30 个任务、WIMLE 有 25/30 个任务，至少一种有效方向变体超过 NJ。Kitchen 单列。前 200K NJ 预热期保存的方向变体模型不计方向收益。

逐任务结果数据日期：2026-12-17。两轮主训练均已完成；每组 1,200,000 原生环境步，训练 seed 为 760001。下载整个仓库后，也可以直接用浏览器打开 `index.html`。
