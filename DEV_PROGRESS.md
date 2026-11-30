# 当前开发进度
更新：2026-11-30（Winnipeg 本地日期）
## V2.9.1 — JOURNAL-001，待 PR 验收
- 从最新 main `f918a16` 开独立修复分支。V2.9.1 移除正式入口 Three.js 的桌面投影接收平面，保留手账内部阴影。CSS 备用模式保持现有样式。
- Chromium 已实测两种模式的同姿态截图、七枚书签点击与翻页、开合、列车暂停与恢复。参数、对比图及未实测项见 [JOURNAL-001 验证记录](docs/modules/journal-001/README.md)。
- 下一步为 PR 视觉验收。当前 Pages 上的正式入口仍需在发布后另行核对。

## V2.9.0 历史基线
- 游戏 V2.9.0；main / sticker-lab-02.html。
- 基线代码提交 [ababc945](https://github.com/Sisyphe2620/Another-Me-Somewhere/commit/ababc945d5b565d2b5762a1b3f93baf17beaeb42)。
- 正确预览：https://sisyphe2620.github.io/Another-Me-Somewhere/sticker-lab-02.html
- 已读取源码 blob 088fa15a60a9d1cb5cda652cfca01f95c9dd3868，标题与注释确认 V2.9.0。
### 已实现（源码/提交层面）
- 高清富士山樱花壁纸、独立列车及视差；连续加减速与贴纸烟雾。
- V2.8.3 手账封面/封底圆角厚度、书脊、独立五金件及指南针归属修复，已集成到正确入口。
- 七章节书签、CSS/Three.js 翻页逻辑、章节页码和主题占位物件。章节尚无完整独立功能。
### 当前问题
- 用户最新要求：手账阴影不得投射到桌面壁纸。源码中存在 opacity .23 的 ShadowMaterial 地面平面；检查移除/禁用外部投影接收面及 CSS fallback 外部阴影，保留书内阴影。
- 实际浏览器渲染、线上部署及七章节交互回归尚未验证。
### 下一步
先修阴影；再做 V2.10.0 番茄钟与今日小事、计时和列车停站联动。其余章节逐步实现。每次版本迭代按 AGENTS.md 维护档案。
### 本轮范围
建立六份开发文档，不修改游戏源码，不升级版本。

### Phase 0 — Codex 交接准备
- 基线仓库目录已检查：正式入口 sticker-lab-02.html，另有 index.html、journal-3d-preview.html、sticker-popup-test.html、book-v06.js、book-v07.js、wallpaper-v106.js 及两张 SVG 壁纸。文件引用和运行时依赖仍需源码审计。
- 交接规范：tasks/README.md；模块索引：docs/modules/README.md。
- 首个待执行任务：CORE-001（只读技术审计及渐进模块化建议）；后续 JOURNAL-001（外部投影修复与回归）。不得提前开展未经确认的重构。
- Codex 云环境、真实浏览器测试、部署状态仍未确认；本轮只修改文档。
