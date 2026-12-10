# 项目约定

本仓库使用 OpenSpec 管理需求与变更，文档使用中文，OpenSpec 结构标题和 SHALL / MUST 关键词保留英文。

- 用户提出的新想法先追加到 `openspec/ideas.md`，保留原意、日期、状态和关联变更。合并重复项时保留来源。
- 已交付行为见 `openspec/specs/`，当前变更见 `openspec/changes/`。开始相关工作前阅读对应规范。
- 明确要求实现的需求，记录方案和验收条件后继续执行。仅讨论的想法保持待讨论状态。
- `docs/design.md` 是早期研究和路线草案，其中尚未实现的方向需要单独讨论。
- 协议结论标注证据与验证范围，未知字段保留原文。设备查询目前仅使用 F9。
- 应用变更运行 `pnpm check`；界面变更检查实际布局。规范变更运行 `pnpm exec openspec validate --all --strict`。
- 工作区中的 `../cbingb666nizweb` 是参考仓库，项目代码与 OpenSpec 记录保存在本仓库。

常用入口：`openspec/README.md`、`openspec/ideas.md`、`docs/design.md`。
