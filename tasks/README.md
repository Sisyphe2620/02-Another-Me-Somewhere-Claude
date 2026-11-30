# Codex 开发任务交接
## 工作流
ChatGPT 设计讨论与资产确认 → 建立任务文档 → Codex 在独立分支实现/测试 → PR → 用户验收 → 合并 → 更新档案。
开发者先读根目录 AGENTS.md、DEV_PROGRESS.md、TODO.md、CHANGELOG.md，按任务读取 GAME_DESIGN.md、ART_GUIDE.md。
任务文档按编号存放在 tasks/pending/，不因执行者自称完成而移动；以实际 PR 状态和用户验收为准。验收合并后可移至 tasks/completed/ 并写入 PR 链接、提交 SHA 和版本。必要时在索引标注进行中或待验收，避免双重修改。
## 首批任务
| 编号 | 内容 | 状态 | 依赖 |
| --- | --- | --- | --- |
| CORE-001 | [技术审计](pending/CORE-001.md) | 待验收 | 无 · [架构审计](../docs/ARCHITECTURE.md) |
| JOURNAL-001 | [外部投影修复](pending/JOURNAL-001.md) | 待执行 | CORE-001 审计结果 |
| CAFE-001 | [树下咖啡馆首版设计交接](pending/CAFE-001.md) | 设计候选，待确认 | 共享手账/存档契约 |
## 模板
每份任务包含：目标、背景、范围、明确不做事项、参考资产路径、验收标准、测试与交付要求、依赖、状态。未确认的参数标为待确认，不虚构资产路径。
每个 PR 记录实际验证、未验证事项、变更文件和回退方案；禁止未经用户同意合并 main。
