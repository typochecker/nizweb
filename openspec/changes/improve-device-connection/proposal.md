# Proposal

## Why

用户发现已配对设备仍需反复选择，断开后又继续展示旧探测信息，页面状态与操作预期不一致。浏览器标签页目前也缺少项目图标。

## What Changes

- 页面启动时检查已授权设备，唯一匹配的配置接口自动连接并读取信息。
- 点击连接优先使用已授权设备；首次授权、多设备选择或主动更换设备时才打开浏览器选择器。
- 主动断开和设备拔出立即清空结果，取消未完成查询，阻止旧结果恢复页面。
- 主动断开后保持断开，点击连接可重连；增加更换设备入口。
- 添加小键盘 favicon，并正确适配 GitHub Pages 的子路径。

## Capabilities

### New Capabilities

- `site-identity`：浏览器标签页中的项目图标。

### Modified Capabilities

- `device-information`：复用设备授权、自动恢复及清空断开状态。

## Impact

修改 WebHID 类型、连接控制器、页面入口与操作文案，补充连接生命周期测试，更新 README 和 OpenSpec；添加 SVG favicon。硬件命令继续仅使用 F9。
