# Device Information Layout

## Purpose

让连接后的设备身份、固件参数和 HID 报告集中、紧凑地呈现，减少页头和大块留白对阅读的占用，并保证长报文及窄屏条件下仍能完整查看参数和操作。

## Requirements

### Requirement: Compact page header and connection controls
页面 SHALL 使用紧凑页头，保留品牌、设备信息标题与源码链接；连接状态和操作 SHALL 紧邻设备信息，移除占据主要首屏空间的大标题介绍区域。

#### Scenario: Open the inspector
- **WHEN** 用户打开页面
- **THEN** 页面顶部直接展示紧凑页头和连接入口，未连接时可看到 Program 授权名称提示

#### Scenario: Connected device
- **WHEN** 设备连接并完成探测
- **THEN** 连接状态、重新探测和断开入口保持可见，设备参数紧随其后

### Requirement: Unified device parameter list
页面 SHALL 将设备身份与固件标量参数放在同一参数区，标签和值同行排列。USB 名称、型号、VID/PID、系列、版本、额外字段、Collection 数量、配置接口及完整版本响应 SHALL 全部保留。

#### Scenario: Display a firmware response
- **WHEN** 设备返回系列、固件版本和额外字段
- **THEN** 参数集中显示，额外字段含义待核实的说明和完整版本响应可查看

### Requirement: Responsive readable details
页面 SHALL 在宽屏使用两列参数项，在窄屏切换为单列参数项。长值 SHALL 自动换行，HID 表格 SHALL 可横向滚动，完整原始数据 SHALL 可展开查看。

#### Scenario: Narrow viewport and long response
- **WHEN** 用户在窄屏查看较长的版本字符串
- **THEN** 参数和值可完整阅读，页面主体没有横向溢出，报告表格可独立滚动

#### Scenario: Inspect original data
- **WHEN** 用户展开完整描述符与原始版本报文
- **THEN** 页面显示完整 JSON，并保留所有报告行
