# 版本记录

## v1.1.0 — 2026-12-26

- 将单文件报告整理为标准静态站点仓库结构：`index.html` + `assets/css/style.css` + `assets/js/data.js` + `assets/js/app.js`。
- 数据从内联脚本抽离为 `data/*.json`（价格、缓存生命周期、测算器参数、厂商链接、来源清单），并提供 `scripts/build_data.py` 重建前端数据。
- 补充 `README.md`、口径说明、来源清单、`.gitignore`、`LICENSE` 与 GitHub Pages 部署工作流。
- 新增页面元信息（description / Open Graph / favicon）；原有内容与交互逻辑保持不变。

## v1.0.0 — 2026-12-25

- 完成《AI Token 价格拆解与商业模式 / 毛利空间报告》单页版本，含四层支出框架、国内外 38 个模型价格对比、22 家缓存生命周期对照、B 端成本测算器、商业模式与毛利分析、口径风险说明。
