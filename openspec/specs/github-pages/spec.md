# GitHub Pages

## Purpose

让用户通过公开地址体验 nizweb，并在主分支更新后自动检查和发布静态站点。通过仓库说明和 About 的网站入口，让其他人也能方便地找到并打开在线页面。

## Requirements

### Requirement: Automatic static deployment
仓库 SHALL 在 main 分支推送后通过 GitHub Actions 安装锁定依赖、执行类型检查与测试、构建静态站点并发布 GitHub Pages。

#### Scenario: Main branch passes checks
- **WHEN** main 的工作流检查和构建成功
- **THEN** 产物发布到 https://typochecker.github.io/nizweb/，资源使用 /nizweb/ 基础路径

#### Scenario: Pull request validation
- **WHEN** Pull Request 触发工作流
- **THEN** 执行检查与构建，发布步骤仅在符合部署条件时运行

### Requirement: Discoverable public URL
项目 SHALL 在 README 和 GitHub 仓库 About 的 Website 中提供在线体验地址。

#### Scenario: Visit from repository
- **WHEN** 用户点击仓库 About 的 Website
- **THEN** 浏览器进入公开的 nizweb 页面
