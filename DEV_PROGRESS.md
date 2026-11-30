# 当前开发进度
更新：2026-11-30（Winnipeg 本地日期）
## 基线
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

## Phase 0 — CORE-001 技术架构审计（待验收）
- 以最新 main `f918a16` 核对正式入口及旧版引用链，详见 [架构审计](docs/ARCHITECTURE.md)。V2.9.0 源码、资源与版本号保持原样。
- 本地 Chromium 软件 WebGL 通过启动、开合、七章/页码及列车停止与重启的状态检查；CDN 阻断时通过 CSS 打开及切章检查。Pages 正式入口文件与基线 blob 一致。
- 实际指针、触控、键盘焦点和视觉仍待验收。下一项为 JOURNAL-001，先记录同姿态截图并验证外部接收面及书内自阴影。

## CAFE-001 — 咖啡馆设计交接候选（非游戏版本）
- 基于 main `f9a63df` 完整读取正式页，咖啡章已有单一贴纸但无经营或存档逻辑。独立档案见 [CAFE](docs/modules/CAFE.md)，任务见 [CAFE-001](tasks/pending/CAFE-001.md)。
- 首版先确认树下车厢场景、配方和最小经营闭环。保留底部列车及旧入口，待共享契约协调。仅文档提交，无运行测试、无部署，游戏仍 V2.9.0。
