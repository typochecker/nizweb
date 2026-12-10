# nizweb

通过浏览器连接 NiZ 键盘，探测并展示真实设备信息。

[在线使用](https://typochecker.github.io/nizweb/) · [想法记录](openspec/ideas.md) · [OpenSpec](openspec/README.md) · [设计草案](docs/design.md)

当前优先适配原有 ATOM68 / 68EC 系列的 USB 配置接口。

## 使用

1. 使用 USB 数据线连接键盘，在桌面版 Chrome 或 Edge 中打开网页。
2. 首次使用时点击「连接设备」，在浏览器授权窗口中选择键盘，配置接口可能显示为 `Program`。以后打开页面会自动连接唯一匹配的已授权键盘，多台设备时由你选择。
3. 连接成功后，页面自动查询版本，显示 USB 名称、识别型号、VID / PID、完整版本响应、固件版本、额外字段，以及 Collection 和 HID 报告信息。

「重新探测」会再次查询版本，「更换设备」打开浏览器选择器。「断开连接」关闭当前 USB 会话并立即清空页面，在当前页面中保持断开；再次点击连接可复用授权直接重连。设备拔出也会清空结果。展开原始数据可以查看完整描述符和版本报文。探测异常时，页面保留本次取得的 USB 信息并显示错误原因，也可以点击「清空信息」回到初始状态。

当前硬件命令为 `F9` 版本查询。额外版本字段按原文展示，含义待后续核实。探测数据保留在当前页面。

## 本地开发

使用 Node.js 24 和 pnpm 11.25.0。

```sh
pnpm install --frozen-lockfile
pnpm dev
```

打开 <http://127.0.0.1:5173/nizweb/>。

```sh
pnpm check
```

检查包含 TypeScript、协议与连接生命周期测试，以及生产构建。`dist/` 是静态发布目录。

## GitHub Pages

仓库的 Settings → Pages → Build and deployment → Source 使用 **GitHub Actions**。

提交推送到 `main` 后，[Pages 工作流](.github/workflows/pages.yml)自动安装依赖、检查、测试、构建并发布。Pull Request 执行检查和构建。Actions 页面也支持手动运行。

工作流使用 GitHub 提供的 `GITHUB_TOKEN` 和部署身份令牌，在部署任务中申请 `pages: write` 与 `id-token: write` 权限。首次启用 Pages 需要仓库管理权限。

## 协议资料

[NiZ 按键与专用功能研究](docs/research/niz-keycodes.md) · [0–255 码位索引](docs/research/niz-keycode-catalog.md)

版本命令和接口匹配依据见 [cbingb666/niz-web 的 ATOM68 研究记录](https://github.com/cbingb666/niz-web/blob/395a8f8e46ab677ecf30536c3e756ab7e68c2683/docs/atom68-research.md)，浏览器传输使用 [WebHID API](https://developer.chrome.com/docs/capabilities/hid)。更多来源和本机观察记录见设计草案。
