# 验证记录

2026-12-10

- `pnpm check` 通过，包括 TypeScript、22 项协议与连接生命周期测试及 Vite 生产构建。
- `pnpm exec openspec validate --all --strict` 通过，包括本次变更和主规范。
- 本地浏览器预览使用临时样例设备，检查排版，不代表新增一次真实硬件查询。临时预览文件已移除，未进入发布产物。
- 1366 × 900 下，页头高 56px，参数为两列共十项。设备区底部约在 679px，主体无横向溢出。
- 390 × 844 下，参数切为单列。使用长 USB 名称和 62 字节版本文本检查换行，十项参数均保留，无超出容器的值，报告表格可独立横向滚动。
- 已检查空状态的连接入口与 Program 提示，以及展开后的完整 USB、固件和 Collection JSON。视口已恢复默认。
- 界面与 OpenSpec 初始化提交 `df5d346` 已推送 main，[GitHub Pages 工作流](https://github.com/typochecker/nizweb/actions/runs/48555752759)的 build 和 deploy 均成功。
- [公开页面](https://typochecker.github.io/nizweb/)返回 HTTP 200，HTML 引用本次构建的 `index-Cq3SKhgY.js` 与 `index-lWc86SLn.css`，两份资源均返回 HTTP 200。
