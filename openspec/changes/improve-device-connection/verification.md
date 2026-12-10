# 验证记录

2026-12-10

- `pnpm check` 通过，包含类型检查、36 项协议及连接生命周期测试和生产构建。
- 新增测试覆盖唯一已授权设备自动恢复、无授权与多候选时的点击选择、不匹配接口过滤、选择取消、授权撤销、枚举失败、插拔与断开，以及枚举、打开和查询过程的迟到结果。
- 浏览器使用临时样例 WebHID 设备验证真实 App 与 DeviceInspector 的交互：打开自动显示 ATOM68 → 点击断开后结果区移除 → 点击连接直接重新显示参数。这里是模拟设备验证，未代替实机验收。
- 浏览器已预览蓝底白色小键盘 SVG，真实开发页面的 favicon 路径为 `/nizweb/keyboard.svg`，构建产物使用相同子路径。临时预览文件已移除。
- OpenSpec 严格校验通过，现有功能规范已同步，保留本次方案与任务记录。
- 提交 `961fdab` 已发布，[GitHub Pages 工作流](https://github.com/typochecker/nizweb/actions/runs/48558829186)的 build 和 deploy 均成功。
- 公开页面引用新构建 `index-XH8l1p-I.js`、`index-TyUkJU4C.css`，页面与两份资源均返回 HTTP 200；`/nizweb/keyboard.svg` 返回 HTTP 200，内容类型为 `image/svg+xml`。
