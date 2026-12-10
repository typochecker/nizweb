# Spec Delta

## Purpose

为 nizweb 提供清晰的小键盘网站图标，让用户在浏览器标签页和侧边标签列表中更容易识别当前项目，并确保图标在 GitHub Pages 子路径和本地开发环境中都可加载。

## ADDED Requirements

### Requirement: Keyboard favicon
页面 SHALL 声明一个小尺寸下可辨认的小键盘图标，资源地址 SHALL 适配网站部署的基础路径。

#### Scenario: Published browser tab
- **WHEN** 用户打开 GitHub Pages 上的 nizweb
- **THEN** 页面声明的图标资源成功加载，图案为蓝底白色小键盘
