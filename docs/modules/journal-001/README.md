# JOURNAL-001 手账阴影 · V2.9.1

正式入口为 `sticker-lab-02.html`。Three.js 场景移除了书本下方的透明阴影接收平面。方向光、阴影贴图及书本网格的投射和接收设置保持原样。CSS 备用模式原有的封面、封底外阴影覆盖规则已生效，纸页内阴影、纸堆侧面和书签接触阴影沿用现有样式。

## 同条件截图

左列为 V2.9.0（`f918a16`），右列为 V2.9.1。每张原始截图是 1440 × 900、DPR 1，拼图保留原图尺寸。每列从上至下为合上、完全展开、展开后旋转及俯仰（yaw 0.46、pitch −0.34）。全部使用 Chromium 156、相同章节、相同视角及姿态，并在截图时固定列车相位和时钟。

- [Three.js 修改前后对比](three.jpg)（SwiftShader，由测试脚本提供从 jsDelivr 下载的 Three.js 0.160.1）
- [CSS 备用模式修改前后对比](css.jpg)（主动阻断 Three.js 模块请求）

在拼图编码前对比 PNG 像素。Three.js 三组分别变化 2,846、4,972、7,217 个像素，变化集中于手账周边投影区域。CSS 三组均逐像素相同。Three.js 地面阴影接收面由 1 个降为 0 个，书本内同时投射和接收阴影的网格在两版均为 124 个，方向光和渲染器阴影仍启用。

架构定位依据为以同一 main 提交为基线的 [CORE-001 审计](https://github.com/Sisyphe2620/Another-Me-Somewhere/blob/59a3c948439f193abfd18a3f2344867e4e2b8503/docs/ARCHITECTURE.md)。

## 回归与验收状态

- 两种模式在旋转及俯仰视角下用指针逐点七枚书签，核对翻页完成后的章号和页码，并通过按钮完成合上与展开。
- 两种模式均验证列车减速至零并重新启动、行驶距离继续增长。Chrome 无页面 JavaScript 异常。CSS 模式记录了预期的模块加载失败警告。
- Safari、硬件 GPU、触控、键盘、小屏、旧入口、WebGL 运行中丢失和动态穿模逐帧检查未实测。截图与回归运行于本地 Chromium，待用户验收。

在 PR 分支从仓库根目录运行 `python3 -m http.server 3000`，打开 `http://localhost:3000/sticker-lab-02.html`。CSS 模式可在浏览器开发者工具中阻断 Three.js 模块后重载。合并后若需回退，revert JOURNAL-001 的独立提交。
