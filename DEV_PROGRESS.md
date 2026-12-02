# 当前开发进度
更新：2026-12-01（Winnipeg 本地日期）

## 本仓库说明
`Sisyphe2620/02-Another-Me-Somewhere-Claude` 是从 `Another-Me-Somewhere` 导入的独立副本，由 Claude 接手开发，与 ChatGPT/Codex 仓库并行、互不合并，用于对比效果。下方 V2.9.2 及以前的记录是导入时的历史。

## V2.26.1 · 主角正式图（已提交 main）

## V2.26.0 · 主角与乘客上车（已提交 main）
- 主角在车厢间走动做事，咖啡车厢坐着乘客。详见 CHANGELOG。
- 下一步：主角正式动作图；之后按评估做"旅途+手账主线"。

## V2.25.0 · 音效与车厢背景音乐（已提交 main）
- 合成音效、车轮声、各车厢背景音乐、声音模式按钮。详见 CHANGELOG。

## V2.24.0 · 杯子/配方/食材/温室/展示墙正式图（已提交 main）

## V2.23.2 · 咖啡杯正式图 11 只（已提交 main）
- 待出图：C-A（6 只站台杯）、C-D（重画灯塔杯、水獭杯、辉光管杯）。

## V2.23.1 · 家具镂空去白底（已提交 main）

## V2.23.0 · 奇异咖啡杯收藏（已提交 main）
- 20 只杯子、多种来源、今日用杯效果、后墙隔板展示。详见 CHANGELOG。

## V2.22.1 · 乘客动物装扮（已提交 main）
- 15 位乘客换成动物装扮新图。

## V2.22.0 · 车站特产、温室、实验室配方（已提交 main）
- 站台小摊、温室种植、实验室合成 12 道新配方。详见 CHANGELOG。
- 下一步：用户出图后替换食材与新配方；邮政车厢（熟客来信、明信片）。

## V2.21.1 · 咖啡车厢正式美术（已提交 main）
- 人物、菜品、拉花杯换成用户出图。

## V2.21.0 · 咖啡车厢经营第一版（已提交 main）
- 菜单小黑板、整点上客结账、专注客人、三位熟客与来信、拉花小游戏；人物和菜品为占位图。详见 CHANGELOG。
- 下一步：用户出图后替换人物与菜品；第二步做车站特产食材、温室种植、实验室合成配方；邮政车厢接收熟客来信与明信片。

## V2.20.0 · 开场进场仪式（已提交 main）
- 铁轨从下方升起，列车从右侧隧道驶入停到原位。详见 CHANGELOG。

## V2.19.0 · 整点大站、番茄钟小站、钓鱼与鱼缸车厢（已提交 main）
- 整点驶入 12 座大站之一；番茄钟停小站；休息时钓鱼，鱼住进鱼缸车厢，可全屏看鱼。详见 CHANGELOG。
- 下一步：猫咪趴在鱼缸玻璃顶平台上看鱼；图鉴（16 种鱼收集进度）；手机适配；桌面版打包。

## V2.11.0 · 辉光管番茄钟与今日小事（已提交 main）
- 平板车时钟实时倒计时，弹窗含"专注"和"今日小事"两个标签页，专注结束列车停站、休息结束重新出发。详见 CHANGELOG。
- 下一步：站台进站动画与鸣笛（需要站台素材）、娱乐室书柜和游戏机、家具自由摆放。

## V2.10.1 · 平板货车挪到最后、只放辉光管时钟（已提交 main）

## V2.10.0 · 新列车（已提交 main）
- 分层列车、程序轮子与连杆、蒸汽、Dock 式悬停放大、点击进入车厢、起居室撸猫撸狗。详见 CHANGELOG。
- 下一步：辉光管番茄钟（25/5 分钟）与今日小事、本地存档、倒计时结束列车减速停站；之后娱乐室书柜和游戏机、家具自由摆放。

## V2.9.3 · 瘦身拆分（已提交 main）
- 图片拆到 `assets/`，样式到 `css/`，脚本到 `js/`；画面与交互不变。详见 CHANGELOG。
- 已验证：CSS 手账模式下新旧版本像素对比一致（Chrome 无头，两种屏幕尺寸）。
- 未验证：Three.js 立体模式（测试环境连不上 CDN）、Safari、真机触控。
- 下一步：V2.10.0 专注功能——可用的番茄钟（默认专注 25 分钟、休息 5 分钟，用户已确认）、今日小事、本地存档，倒计时结束时列车减速停站。
## V2.9.2 已合并 · JOURNAL-002
- [PR #12](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/12) 沿用设计检查点分支，Codex 完成正式入口六条底部书签和章页映射。专注入口待迁移，现有专注内容保留。
- Chromium 双路径回归、模拟触控、几何抽样及局部截图见 [JOURNAL](docs/modules/JOURNAL.md#v292--journal-002-六条底部皮革书签)。用户已通过模型效果验收，对应实现 `da4438b1`。总控已审核源码范围、用户验收版本一致性及 Codex 回归证据，并合并 PR #12（1731caa）。Safari、硬件 GPU 和真机触控仍待验证。
- [正式 Pages 入口](https://sisyphe2620.github.io/Another-Me-Somewhere/sticker-lab-02.html) 合并前 Codex 实测为 V2.9.1；合并后 main 标题确认 V2.9.2。GitHub Pages 工作流成功；线上 HTTP/响应 blob 尚待独立核对（当前总控网络访问失败）。[Pages 工作流](https://github.com/Sisyphe2620/Another-Me-Somewhere/actions/runs/46483086794)。见 [任务记录](tasks/pending/JOURNAL-002.md)。

## V2.9.0 历史基线
- 游戏 V2.9.0；main / sticker-lab-02.html。
- 基线代码提交 [ababc945](https://github.com/Sisyphe2620/Another-Me-Somewhere/commit/ababc945d5b565d2b5762a1b3f93baf17beaeb42)。
- 正确预览：https://sisyphe2620.github.io/Another-Me-Somewhere/sticker-lab-02.html
- 已读取源码 blob 088fa15a60a9d1cb5cda652cfca01f95c9dd3868，标题与注释确认 V2.9.0。
## 已实现（源码/提交层面）
- 高清富士山樱花壁纸、独立列车及视差；连续加减速与贴纸烟雾。
- V2.8.3 手账封面/封底圆角厚度、书脊、独立五金件及指南针归属修复，已集成到正确入口。
- 七章节书签、CSS/Three.js 翻页逻辑、章节页码和主题占位物件。章节尚无完整独立功能。
## 当前问题
- 用户最新要求：手账阴影不得投射到桌面壁纸。源码中存在 opacity .23 的 ShadowMaterial 地面平面；检查移除/禁用外部投影接收面及 CSS fallback 外部阴影，保留书内阴影。
- 实际浏览器渲染、线上部署及七章节交互回归尚未验证。
## 下一步
先修阴影；再做 V2.10.0 番茄钟与今日小事、计时和列车停站联动。其余章节逐步实现。每次版本迭代按 AGENTS.md 维护档案。
## 本轮范围
建立六份开发文档，不修改游戏源码，不升级版本。

## Phase 0 — Codex 交接准备
- 基线仓库目录已检查：正式入口 sticker-lab-02.html，另有 index.html、journal-3d-preview.html、sticker-popup-test.html、book-v06.js、book-v07.js、wallpaper-v106.js 及两张 SVG 壁纸。文件引用和运行时依赖仍需源码审计。
- 交接规范：tasks/README.md；模块索引：docs/modules/README.md。
- 首个待执行任务：CORE-001（只读技术审计及渐进模块化建议）；后续 JOURNAL-001（外部投影修复与回归）。不得提前开展未经确认的重构。
- Codex 云环境、真实浏览器测试、部署状态仍未确认；本轮只修改文档。

## Phase 0 — CORE-001 技术架构审计（总控审核通过，PR #2 已合并）
- 以最新 main `f918a16` 核对正式入口及旧版引用链，详见 [架构审计](docs/ARCHITECTURE.md)。V2.9.0 源码、资源与版本号保持原样。
- 本地 Chromium 软件 WebGL 通过启动、开合、七章/页码及列车停止与重启的状态检查；CDN 阻断时通过 CSS 打开及切章检查。Pages 正式入口文件与基线 blob 一致。
- 实际指针、触控、键盘焦点和视觉仍待验收。下一项为 JOURNAL-001，先记录同姿态截图并验证外部接收面及书内自阴影。

## 2026-11-30 — V2.9.1 · JOURNAL-001 总控协调
- CORE-001 [PR #2](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/2) 已合并（f9a63df）；保留原审计及历史基线。
- 采用 [PR #4](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/4) 的 Codex 修复及 Chromium 测试证据；候选提交 504ed5b，正式入口 blob 513a26ca273e4f330b230cbc70134eca8f40071a。总控独立比较完整源码，确认仅版本标题、外部 ShadowMaterial 接收面及说明/空白变化，其他实际代码和内嵌素材不变。CSS 中 V2.9.0 的章节历史注释保留。
- [PR #3](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/3) 是重复静态检查候选；保留其有用的模块档案及实施记录，采用 PR #4 源码和截图，不重复合并代码。
- 两种渲染路径的同姿态对比与七书签指针、开合、列车停启由 Codex 实测通过；见 [验证记录](docs/modules/journal-001/README.md)。总控未独立重跑浏览器；Safari、硬件 GPU、触控、键盘、小屏、旧入口、运行中 WebGL 丢失及动态穿模仍待验收。
- V2.9.1 已经总控范围及测试报告审核并通过 PR #4 合并至 main（ed81eea）；PR #3 已关闭未合并，保留分支历史。Pages 部署工作流已启动，线上实际文件与设备视觉仍须单独核对。模块档案见 [JOURNAL](docs/modules/JOURNAL.md)。
- 下一步建议 CORE-002 可重复测试机制，暂不开展未经用户确认的大规模重构；V2.10.0 专注与今日小事待设计/工程任务。长期总控授权与单任务单执行者规则已纳入 AGENTS.md。

## 2026-11-30 — JOURNAL-002 设计检查点（候选）
- 在 V2.9.1 核对手账底部双飘带与七章导航的不同实现，记录 [JOURNAL-002](tasks/pending/JOURNAL-002.md)。具体美术修改待用户确认；CORE-002 浏览器基线另行执行。未改正式源码、资产或版本，未开展视觉/部署验收。
