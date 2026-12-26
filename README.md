# AI Token 价格拆解与商业模式 / 毛利空间报告

> 数据基准日：**2026-12-25** ｜ 公开资料整理与交互式成本测算，不构成采购报价或投资建议。

按「标准用量费 → 半标准费 → 平台费 → 非标商务项」四层还原 B 端 AI Token 真实总支出，横向对比国内外 **25+ 模型工厂、38 个模型**的公开计费口径，拆解缓存生命周期、存储费、商业模式与毛利空间，并提供可实时联动的 B 端成本测算器。

<!-- GitHub 仓库 About 栏可直接粘贴：AI Token 价格拆解与商业模式研究报告：四层支出框架、25+ 模型工厂计价口径、缓存 TTL 与交互式 B 端成本测算器 -->

## 核心结论

1. **价格转向 K 型分层**：国内归一化均价 6.8 → 13.46 元/MTok 的同时调用量增约 3 倍；经济型逼近边际成本，旗舰绑定能力溢价。
2. **标价不是最大变量**：缓存命中与未命中可差 50 倍，显式写入费最高达输入价 200%，长上下文「整单跳档」×2，叠加后实际单价相差 5–10 倍。
3. **平台费形态分化**：国内以预留吞吐 / 模型单元 / 订阅套餐为主，海外明码标价数据驻留 +10%、机密推理 +40%、Priority 1.8–2×、PTU/GSU 预留容量。
4. **国内毛利已有验证样本**：智谱 2026H1 API 收入 8.25 亿元（+2736%），API 毛利率由 −0.4% 转正至 24.6%；券商测算国内 API 毛利 20%–40%。
5. **胜负手是利用率与付费率**：Anthropic S-1 口径毛利率 85.4%（仅扣推理成本，计入全部算力开支约 45%）；「单卡小时有效产出 token」决定长期毛利上限。

## 页面内容

| 章节 | 内容 |
| --- | --- |
| 四层支出框架 | 标准用量费 / 半标准费 / 平台费 / 非标商务项 |
| 标准用量费 | 国内 19 个 + 海外 19 个模型价格表，支持国内/海外切换、关键词搜索、输出价排序、相对量级条形图 |
| 半标准费 | 缓存三件套（写入/命中/存储）、长上下文阶梯、Batch/错峰/优先级/合规溢价 |
| 缓存生命周期 | 22 家厂商隐式/显式缓存的 TTL、续期、存储费、过期重建全量对照与筛选 |
| 平台费与非标 | 公开口径与一客一议实况 |
| **B 端成本测算器** | 13 个模型方案，可调会话次数、输入/输出 token、命中率、会话间隔、存储时长，实时联动费用拆解表（含 TTL 过期重建与按小时存储费） |
| 商业模式与毛利 | 玩家分层、公开财报/招股书口径、毛利空间与敏感项 |
| 底层逻辑与推广 | 算力→账单传导链、八类市场打法与案例 |
| 口径与风险 | 五个口径陷阱、灰色中转风险、未公开/冲突项 |

## 目录结构

```text
.
├── index.html                     # 报告主页面（静态入口，可直接双击打开）
├── assets/
│   ├── favicon.svg                # 站点图标
│   ├── images/token-usage-case.png # 真实案例：平台 Token 消耗明细截图
│   ├── css/style.css              # 页面样式（响应式、无外部框架依赖）
│   └── js/
│       ├── data.js                # 由 scripts/build_data.py 从 data/*.json 生成
│       └── app.js                 # 价格表筛选排序、缓存筛选、成本测算器交互逻辑
├── data/                          # 结构化数据（唯一数据源，便于二次分析）
│   ├── pricing-cn.json            # 国内 19 个模型公开刊例价（CNY/MTok）
│   ├── pricing-global.json        # 海外 19 个模型公开刊例价（USD/MTok）
│   ├── vendor-links.json          # 厂商官方定价页链接
│   ├── cache-lifecycle.json       # 22 家缓存 TTL / 写入 / 命中 / 存储费 / 过期规则
│   ├── calculator-models.json     # 测算器 13 个模型参数、汇率与默认选中项
│   └── sources.json               # 24 条一手与权威来源
├── docs/
│   ├── methodology.md             # 口径、测算公式与假设说明
│   ├── sources.md                 # 数据来源清单
│   └── changelog.md               # 版本记录
├── scripts/
│   └── build_data.py              # 从 data/*.json 重新生成 assets/js/data.js
├── .github/workflows/pages.yml    # GitHub Pages 自动部署工作流
├── .gitignore
└── LICENSE
```

## 本地预览

页面为纯静态资源，**无外部 CDN、无构建步骤、无后端依赖**，两种方式均可：

```bash
# 方式一：直接用浏览器打开 index.html
# 方式二：本地起一个静态服务（推荐，便于检查相对路径）
python -m http.server 8000
# 然后访问 http://localhost:8000
```

## 修改与维护

数据集中在 `data/`，页面只读取 `assets/js/data.js`（挂到 `window.TOKEN_REPORT_DATA`）。**修改 JSON 后需重新生成前端数据文件**：

```bash
# 1. 编辑 data/*.json（价格、缓存口径、测算器参数、来源）
# 2. 重新生成 assets/js/data.js
python scripts/build_data.py
# 3. 如需调整展示与交互，编辑 index.html、assets/css/style.css、assets/js/app.js
```

之所以保留 `assets/js/data.js` 而不是直接 `fetch('data/*.json')`，是为了让 `index.html` 在 `file://` 下双击也能正常运行（避免浏览器 CORS 限制）。

## 部署到 GitHub Pages

仓库推送到 GitHub 后任选一种方式：

- **Actions 自动部署（推荐）**：仓库已内置 `.github/workflows/pages.yml`，推送到 `main` 或 `master` 分支后自动发布；首次使用需在 `Settings → Pages → Build and deployment` 将 Source 设为 **GitHub Actions**。
- **分支部署**：`Settings → Pages → Build and deployment → Deploy from a branch`，选择 `main` / `/(root)` 并保存。

## 数据口径与免责声明

- 价格均为各厂商官方刊例价（个别标注「媒体」「第三方」的条目已在表中注明），单位默认为每百万 token；测算器汇率按 `1 USD ≈ 7.2 CNY`。
- 促销价、区域价与限时折扣随时变化，合同前须复核官方控制台。
- 测算器仅展示缓存命中率、TTL 过期重建、写入溢价与存储时长对账单的**相对影响**，不含工具调用、平台费与非标商务项，不是精确报价。
- 不同财报口径不可混用：综合毛利率 ≠ 推理毛利率 ≠ 付费推理毛利率。详见 [docs/methodology.md](docs/methodology.md)。
- 本仓库为公开资料整理与研究示例，不构成采购报价或投资建议。

## 版本记录

见 [docs/changelog.md](docs/changelog.md)。

## License

[MIT](LICENSE)。转载或引用请注明数据来源与基准日期。
