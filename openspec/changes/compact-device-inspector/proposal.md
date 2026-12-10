# Proposal

## Why

用户实际连接后的截图显示，页头和介绍区域占用过高，设备参数分散在多个大区块。需要把页面收紧，让连接后的核心信息更容易一起查看。

## What Changes

- 将大标题介绍区收为紧凑页头，保留品牌、页面标题和源码链接。
- 缩小连接操作区及设备标题区的留白。
- 将身份和固件参数合并为标签和值同行的紧凑列表，窄屏使用单列。
- 收紧报告表格与空状态，保留完整参数、原始数据、错误提示和连接操作。

## Capabilities

### New Capabilities

- `device-information-layout`：设备信息页的紧凑布局和窄屏可读性。

### Modified Capabilities

无。现有查询和连接行为保持原规范。

## Impact

修改 `src/App.tsx` 和 `src/styles.css`，更新相关需求记录。由现有 GitHub Pages 工作流发布，硬件查询范围仍为 F9。
