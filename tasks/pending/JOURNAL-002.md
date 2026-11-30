# JOURNAL-002 · 手账底部六条皮革书签

- 唯一执行者 Codex。分支 `docs/journal-002-ribbon-design-checkpoint`，沿用 [PR #12](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/12)。
- 基线 `b00d0db` / V2.9.1。JOURNAL-001 已合并，CORE-002（PR #11）独立推进。V2.9.2 模型已通过用户验收，实现提交 `da4438b1`。总控已审核通过，PR #12 合并至 main（1731caa）。Safari、硬件 GPU、真实设备触控待测；任务保留原路径以维护现有链接。GitHub Pages 工作流成功；线上 HTTP/响应 blob 尚待独立核对（当前总控网络访问失败）。[Pages 工作流](https://github.com/Sisyphe2620/Another-Me-Somewhere/actions/runs/46483086794)。

## 目标与参考

用户提供的红圈概念图用于核对燕尾、皮纹、针脚和厚度。六条功能书签替换右侧七章书签和底部两条装饰飘带。锁定正式入口 `sticker-lab-02.html`。专注章入口待迁移，保留其原定义、资源及桌面内容。

## 验收与交付

核对开合、半开、翻页、旋转、鼠标与触屏命中、键盘、两种渲染模式、无可见图文、书内阴影、页缝穿模及列车回归。待验收项与实测范围见 [JOURNAL](../../docs/modules/JOURNAL.md#v292--journal-002-六条底部皮革书签)。

在 PR 分支的仓库根目录运行 `python3 -m http.server 3000`，打开 `http://localhost:3000/sticker-lab-02.html`。可阻断 Three.js 模块请求后重载以检查 CSS 备用模式。合并前可关闭候选 PR；合并后可 revert JOURNAL-002 实现提交。
