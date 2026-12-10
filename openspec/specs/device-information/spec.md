# Device Information

## Purpose

通过 WebHID 连接首批适配的 NiZ ATOM68 / 68EC 系列，读取并展示可核实的设备身份和固件信息，保留 USB 原名、完整响应以及未知字段的原文，帮助用户了解当前设备。

## Requirements

### Requirement: User initiated connection
系统 SHALL 在用户点击连接操作后调用浏览器设备选择器，检查配置接口，并显示连接进度与错误。

#### Scenario: Connect a compatible keyboard
- **WHEN** 用户选择具有匹配 USB ID、Usage 和 64 字节输入输出报告的设备
- **THEN** 页面显示 USB 描述符信息并发起 F9 查询

#### Scenario: Browser cannot use WebHID
- **WHEN** 浏览器缺少 WebHID、安全上下文或必要的权限策略
- **THEN** 页面说明原因并禁用连接入口

### Requirement: Preserve device identity and firmware evidence
系统 SHALL 分别显示 USB 原始名称、识别型号、VID/PID、配置接口、Collection、报告描述、设备系列、固件版本、额外版本字段和完整版本响应。未知字段 SHALL 保留原文和待核实说明。

#### Scenario: Configuration interface is named Program
- **WHEN** USB 产品名为 Program 且固件响应可识别为 ATOM68
- **THEN** 页面同时展示 Program 和 ATOM68，保留完整版本字符串

#### Scenario: Additional firmware field has unknown meaning
- **WHEN** F9 返回主版本之后的额外字段
- **THEN** 页面按原文展示并注明含义待核实

### Requirement: Read only firmware query
系统 SHALL 仅使用 F9 硬件查询，将 Report ID 0 与 64 字节协议载荷分别传入 WebHID，处理超时和取消，并仅接受当前设备的匹配响应。

#### Scenario: Firmware query fails
- **WHEN** 查询超时、报文格式错误或发送失败
- **THEN** 页面保留已取得的 USB 信息，显示错误并关闭失败会话

### Requirement: Connection lifecycle and session data
系统 SHALL 提供重新探测与断开操作，串行处理同一设备的操作，防止旧会话的异步结果覆盖当前状态，探测数据保留在当前页面。

#### Scenario: Disconnect after a successful query
- **WHEN** 用户断开连接或设备拔出
- **THEN** 页面标记已断开并保留最近一次设备信息

#### Scenario: Picker is cancelled
- **WHEN** 用户取消设备选择窗口
- **THEN** 已有连接和设备信息继续保留
