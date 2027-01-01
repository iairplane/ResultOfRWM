# ResultOfRWM

**2027-01-01 · [从单任务到统一策略](https://iairplane.github.io/ResultOfRWM/reports/2027-01-01/)**

31 个任务，SAC、DR.Q、WIMLE 三种算法，原版、NJ、RJ、OJ 四种配置。372 组完成原场景测试，359 组有新场景复评。RJ/OJ 分组模型在新场景的平均成功率为 19.32%，同样分组的 WIMLE 为 14.03%，NJ 为 15.19%。

[单任务总表](reports/2027-01-01/single-task.xlsx) · [分组蒸馏](https://iairplane.github.io/ResultOfRWM/reports/2027-01-01/#groups) · [统一模型训练曲线](https://iairplane.github.io/ResultOfRWM/reports/2027-01-01/#unified) · [实验数据](reports/2027-01-01/measurements.zip)

**2026-12-28 · [把八个单任务策略蒸馏到两个模型](https://iairplane.github.io/ResultOfRWM/reports/2026-12-28/eight-tasks.html)**

RJ、OJ 各用一个学生模型学习四项任务。每组从同一份 DAgger 权重续训 15,000 次，在相同测试场景下，DAgger + MoE 比单独续训 DAgger 多成功 48 回合。八项平均成功率从 62.13% 提高到 68.13%。

[验证成功率曲线](https://iairplane.github.io/ResultOfRWM/reports/2026-12-28/eight-tasks.html#curves) · [曲线数据](reports/2026-12-28/curves.csv) · [逐项测试结果](reports/2026-12-28/results.csv)

**2026-12-26 · [蒸馏的几种尝试](https://iairplane.github.io/ResultOfRWM/reports/2026-12-26/)**

RJ 和 OJ 各用一个学生模型执行四项任务。按验证集选点后，八任务平均成功率从 34.63% 提高到 63.75%。每项在 100 个独立测试初态上复评。

[成功率与平均回报曲线](https://iairplane.github.io/ResultOfRWM/reports/2026-12-26/#curves) · [曲线数据](reports/2026-12-26/curves.csv) · [逐项验证与测试](reports/2026-12-26/results.csv)

[2026-12-23 · 六任务统一模型结果](https://iairplane.github.io/ResultOfRWM/reports/2026-12-23/)

## 前期单任务结果 · 2026-12-17

HumanoidBench 31 个环境的完整结果：DR.Q 四方法与 WIMLE 五方法，共 279 组训练、558 项百回合评估、62 张训练曲线和 558 段代表视频。

[在线查看结果](https://iairplane.github.io/ResultOfRWM/)

首页可切换 backbone、验证集选点或训练终点，以及平均回报、CVaR10、官方达标率。表格提供 Excel 与 CSV 下载；两个详细结果页提供逐任务曲线和同场景代表视频。

- [全部结果](https://iairplane.github.io/ResultOfRWM/)
- [DR.Q 四方法与视频](https://iairplane.github.io/ResultOfRWM/drq.html)
- [WIMLE 五方法与视频](https://iairplane.github.io/ResultOfRWM/wimle/)
- [完整 Excel](data/RWM_ALL_RESULTS_20261217.xlsx)

按验证集选点、在独立 100 回合上测试后，DR.Q 有 26/30 个任务、WIMLE 有 25/30 个任务，至少一种有效方向变体超过 NJ。Kitchen 单列。前 200K NJ 预热期保存的方向变体模型不计方向收益。

逐任务结果数据日期：2026-12-17。两轮主训练均已完成；每组 1,200,000 原生环境步，训练 seed 为 760001。下载整个仓库后，也可以直接用浏览器打开 `index.html`。
