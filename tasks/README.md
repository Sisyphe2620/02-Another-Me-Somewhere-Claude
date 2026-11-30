# Codex 开发任务交接
## 工作流
ChatGPT 设计讨论与资产确认 → 建立任务文档 → Codex 在独立分支实现/测试 → PR → 总控按授权审核（重大事项须用户确认） → 合并 → 更新档案。
开发者先读根目录 AGENTS.md、DEV_PROGRESS.md、TODO.md、CHANGELOG.md，按任务读取 GAME_DESIGN.md、ART_GUIDE.md。
任务文档按编号存放在 tasks/pending/，不因执行者自称完成而移动；以实际 PR 状态、总控授权验收及用户视觉验收为准。验收合并后可移至 tasks/completed/ 并写入 PR 链接、提交 SHA 和版本。必要时在索引标注进行中或待验收，避免双重修改。
## 首批任务
| 编号 | 内容 | 状态 | 依赖 |
| --- | --- | --- | --- |
| CORE-001 | [技术审计](pending/CORE-001.md) | 审核通过、PR #2 已合并 | 无 · [架构审计](../docs/ARCHITECTURE.md) |
| JOURNAL-001 | [外部投影修复](pending/JOURNAL-001.md) | PR #4 已合并，Pages/设备验收另记 | CORE-001 已合并；PR #3 已关闭，档案已保留 |
## 模板
每份任务包含：目标、背景、范围、明确不做事项、参考资产路径、验收标准、测试与交付要求、依赖、状态。未确认的参数标为待确认，不虚构资产路径。
每个 PR 记录实际验证、未验证事项、变更文件和回退方案；仅总控可按 AGENTS.md 的用户授权合并 main；执行者不得自行合并。

## 任务认领
执行者开始前检查开放 PR 和本索引；写明任务 ID、唯一执行者、分支、依赖及状态。已交给 Codex 的任务不再由模块聊天窗口改代码。共享文件及重复任务由总控统一协调。代码合并与 Pages 发布及用户视觉验收分开记录。

## 近期已合并任务
- JOURNAL-002：[六条底部皮革书签](pending/JOURNAL-002.md)；唯一执行者 Codex；独立分支 `docs/journal-002-ribbon-design-checkpoint`，沿用 [PR #12](https://github.com/Sisyphe2620/Another-Me-Somewhere/pull/12)；JOURNAL-001 已合并，CORE-002 测试基础另行处理；用户已验收模型效果，总控已审核并合并（1731caa）；Pages 线上响应与设备验证仍待完成。
