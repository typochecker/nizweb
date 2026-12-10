# 需求与想法记录

这里使用 OpenSpec 管理 nizweb 的需求、方案和完成情况。

| 位置 | 用途 |
| --- | --- |
| [ideas.md](ideas.md) | 想法收件箱，保留原意、状态、待确认问题和相关变更 |
| [specs/](specs/) | 已交付行为及可验收场景 |
| [changes/](changes/) | 每项变更的 proposal、design、specs 和 tasks |
| `changes/archive/` | 已完成变更归档后保存于此 |
| [config.yaml](config.yaml) | 项目背景和文档语言约定 |
| [早期设计草案](../docs/design.md) | 协议研究、实机观察和后续方向 |

你可以直接在聊天里提出想法。记录时保留原意，并注明“待讨论”“已确认待实施”“进行中”“已实现”或“暂缓”。相关疑问放在同一条记录下。只有明确准备实施的内容才进入具体变更方案。

每个变更先写清为什么做、预期行为、实现选择和验收任务。实现后更新任务状态，将交付行为同步到主规范，保留变更历史。未完成内容保持未勾选。

```sh
pnpm exec openspec list
pnpm exec openspec list --specs
pnpm exec openspec show compact-device-inspector
pnpm exec openspec validate --all --strict
```

OpenSpec CLI 固定为项目开发依赖 `@fission-ai/openspec@2.3.0`，运行 `pnpm install --frozen-lockfile` 即可安装。仓库的 `.agents/skills/` 包含官方生成的 Codex 工作流入口。
