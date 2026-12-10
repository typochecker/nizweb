# 想法收件箱

记录日期采用本地日期。已确认的需求和草案方向分别注明来源，避免把讨论自动变成实施承诺。

## 用户提出的需求

| 编号 | 日期 | 想法或原话 | 状态 | 记录与关联 |
| --- | --- | --- | --- | --- |
| IDEA-001 | 2026-12-10 | “连接设备，以及连接成功后探测设备信息，将设备信息各种信息显示出来” | 已实现 | [device-information](specs/device-information/spec.md)。当前信息来自 USB/HID 描述符和 F9 版本查询 |
| IDEA-002 | 2026-12-10 | USB 名称可能是 Program，希望连接后读取并显示名称、版本和其他参数 | 已实现 | USB 原名与识别型号分别展示，额外版本字段保持原文 |
| IDEA-003 | 2026-12-10 | 提交代码后自动发布 GitHub Pages，让自己和别人直接体验 | 已实现 | [github-pages](specs/github-pages/spec.md)，[在线页面](https://typochecker.github.io/nizweb/) |
| IDEA-004 | 2026-12-10 | “将地址放到 about 中，一点击就能跳转，方便体验” | 已实现 | GitHub 仓库 About 的 Website 指向在线页面 |
| IDEA-005 | 2026-12-10 | “界面太松散了，应该把这些参数都列到一起，紧凑一些，并且这个头部太大了” | 已实现 | [compact-device-inspector](changes/compact-device-inspector/proposal.md)，缩小头部并集中排列参数，已发布；[验证记录](changes/compact-device-inspector/verification.md) |
| IDEA-006 | 2026-12-10 | “建立openspec，我有很多想法，需要都记录下来” | 已建立 | 本目录、想法收件箱、基线规范及 Codex 项目约定已建立；后续想法继续追加 |
| IDEA-007 | 2026-12-10 | 参考原项目和其他项目的通信、协议与格式，自己实现项目 | 持续进行 | [设计草案与资料来源](../docs/design.md)。复用代码时保留适用的许可声明 |
| IDEA-008 | 2026-12-10 | “我点击连接，弹窗显示已连接，为什么这里不直接显示连接信息？还需要我再次点击选择？” | 已实现 | [improve-device-connection](changes/improve-device-connection/proposal.md)，复用已授权设备并自动显示信息 |
| IDEA-009 | 2026-12-10 | “我点击断开连接，按说应该清空页面，但是还是显示已连接的探测信息” | 已实现 | [improve-device-connection](changes/improve-device-connection/proposal.md)，断开即清空，阻止过期响应恢复结果 |
| IDEA-010 | 2026-12-10 | “再给我加上图标，这里太丑了” | 已实现 | [improve-device-connection](changes/improve-device-connection/proposal.md)，浏览器标签页使用小键盘图标 |
| IDEA-011 | 2026-12-10 | 暂时不继续写代码，先梳理各按键的值，收集 NiZ 自带的特殊功能键 | 第一轮资料已整理 | [研究说明](../docs/research/niz-keycodes.md)、[完整码位索引](../docs/research/niz-keycode-catalog.md)。保留型号、版本和证据差异，尚未形成应用能力表 |
| IDEA-012 | 2026-12-10 | “可以去github上搜集一些类似项目……这些信息就藏在他们的代码中” | 首批检索与代码核对完成 | 已阅读七个相关 GitHub 仓库的代码或手册；[来源与阅读位置](../docs/research/niz-keycodes.md)。后续继续交叉验证，当前不实施编辑器 |

## 早期草案中的方向

下列内容来自 `docs/design.md` 的设计建议，状态均为待讨论，尚未作为下一阶段的用户实施要求。

| 编号 | 方向 | 已知依据或待确认问题 |
| --- | --- | --- |
| DRAFT-001 | F2 读取配置和显示实际组数 | 原生 HID 观察到九组共 612 条记录；浏览器版的范围、展示和验收需要另定 |
| DRAFT-002 | 原始快照、备份、导入导出和诊断记录 | 待讨论文件格式、保存内容及页面入口 |
| DRAFT-003 | 键位与层编辑、差异与撤销 | 待核实物理键位、Fn 与九组的用途 |
| DRAFT-004 | 配置写入和回读核对 | 待确定完整组格式、恢复方式和对应设备的实机验收 |
| DRAFT-005 | 原厂 .pro 文件转换 | 已有六组文件与本机九组数据的映射范围待验证 |
| DRAFT-006 | 宏、计数、RGB 与更多型号 | 每项分别收集协议证据和对应硬件样本 |
| DRAFT-007 | 校准与固件升级 | 远期方向，需要独立设计与硬件验证 |

## 仍待核实的事实

- `68EC(S)BLe;V1.4.1;V1.1;` 中最后一个 `V1.1` 的含义，当前称为“额外版本字段”。
- 九组配置的用途、不同固件的组数规则、物理位置与记录键号的对应关系。
- 其他命令及格式的证据与验证范围见 [设计草案](../docs/design.md)。

## 新想法模板

后续依次使用 IDEA-013、IDEA-014 等编号。需要展开讨论时，可在表格下增加对应的小节。

```text
编号：IDEA-013
日期：
用户原话或原意：
想解决的问题：
状态：待讨论
待确认：
关联变更：
验收或完成记录：
```
