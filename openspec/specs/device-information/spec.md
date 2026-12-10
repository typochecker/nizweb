# Device Information

## Purpose

通过 WebHID 连接首批适配的 NiZ ATOM68 / 68EC 系列，读取并展示可核实的设备身份和固件信息，保留 USB 原名、完整响应以及未知字段的原文，帮助用户了解当前设备。

## Requirements

### Requirement: User initiated connection
系统 SHALL 在页面启动时检查已授权且当前连接的兼容配置接口，只有一台时自动连接并显示信息。点击连接 SHALL 优先复用唯一的已授权接口；首次授权、多台设备选择或用户主动更换设备时 SHALL 在用户点击中打开选择器，显示连接进度和错误。

#### Scenario: Connect a compatible keyboard
- **WHEN** 用户选择具有匹配 USB ID、Usage 和 64 字节输入输出报告的设备
- **THEN** 页面显示 USB 描述符信息并发起 F9 查询

#### Scenario: Browser cannot use WebHID
- **WHEN** 浏览器缺少 WebHID、安全上下文或必要的权限策略
- **THEN** 页面说明原因并禁用连接入口

#### Scenario: One previously authorized keyboard
- **WHEN** 页面启动检查到唯一匹配的已授权设备
- **THEN** 自动连接和查询信息，不再次打开浏览器选择器

#### Scenario: No authorized keyboard or multiple candidates
- **WHEN** 没有已授权的兼容接口或存在多台候选设备
- **THEN** 页面等待用户点击连接并选择设备，不自动猜测目标

#### Scenario: Ignore unrelated authorized HID interfaces
- **WHEN** 浏览器返回其他网站功能曾授权的 HID 接口或报告格式不匹配的接口
- **THEN** 系统仅将匹配当前设备规则的配置接口作为自动连接候选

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
系统 SHALL 提供重新探测、断开和更换设备操作，串行处理同一设备的打开关闭操作，防止旧会话的异步结果覆盖当前状态。主动断开或设备拔出 SHALL 立即清空探测信息和错误并取消查询；主动断开后 SHALL 保持断开，直到用户再次点击连接或重新打开页面。

#### Scenario: Disconnect after a successful query
- **WHEN** 用户断开连接或设备拔出
- **THEN** 页面清空设备结果，回到未连接状态，旧设备响应不能恢复结果

#### Scenario: Picker is cancelled
- **WHEN** 用户取消设备选择窗口
- **THEN** 已有连接和设备信息继续保留

#### Scenario: Manual disconnect retains authorization
- **WHEN** 用户手动断开后再次点击连接，原设备仍已授权且可用
- **THEN** 直接重连该设备，断开期间页面保持清空，不因后台恢复操作自动连接

#### Scenario: Disconnect during an unfinished operation
- **WHEN** 用户在枚举设备、打开接口或查询版本期间断开
- **THEN** 过期异步结果被忽略，接口打开关闭顺序保持正确，新会话不会被旧会话的关闭影响
