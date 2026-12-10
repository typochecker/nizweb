# NiZ 按键编码与专用功能资料

2026-12-10 · 第一轮资料收集 · 面向原有 ATOM68 / 68EC 系列

本轮仅整理资料，没有修改应用代码，也没有向键盘发送配置、校准或升级命令。用户截图中的编程软件为 `68EC(S)BLe 1.3.1`；下面用于静态核对的原厂样本是另一版本，不能把其所有条目直接当成本机已验证功能。

[查看 0–255 完整码位表](niz-keycode-catalog.md)。表中保留未知项、资料冲突和其他型号专用扩展。它是研究索引，尚未作为应用的按键能力表。

## “按键的值”有几个不同层次

| 内容 | 例子 | 用途 |
| --- | --- | --- |
| 物理键位编号 | F0 记录中的一基键号 1–68 | 表示键盘上的哪个位置 |
| NiZ 内部功能码 / HWCode | A 为 43 / `0x2B`，右 Fn 为 156 / `0x9C` | 表示该位置执行什么动作 |
| 普通 HID Usage | A 是键盘页 `0x07` 下的 `0x04` | 键盘最终向操作系统报告的标准用途 |
| 宏、组合、模拟击键类型 | 单/组合、连发、按次数播放、按住播放、开关播放 | 决定怎样执行一个或多个功能码 |
| 固件内置快捷操作 | Fn + M、Fn + G、长按或同时按多个方向键 | 部分动作带参数或长按语义，未必都有独立功能码 |

NiZ 内部功能码取自 S1、S2、S5、S6；标准 Usage 定义见 S10。不能将浏览器 `KeyboardEvent.keyCode`、Windows 虚拟键、QMK 名称或 HID Usage 的数字直接写入 NiZ 配置。NiZ 的层 Fn 156/166 也需要与 Mac 专用 Fn 207 分开。

## GitHub 资料及直接阅读位置

| 编号 | 项目 / 固定版本 | 阅读位置与用途 | 适用边界 |
| --- | --- | --- | --- |
| S1 | [cho45/niz-tools-ruby](https://github.com/cho45/niz-tools-ruby/tree/185077c4de8a22c9d66431e12990b08dfa5154a1) | [niz.rb 的 HWCODE](https://github.com/cho45/niz-tools-ruby/blob/185077c4de8a22c9d66431e12990b08dfa5154a1/niz.rb)，基本码表及早期读写报文 | 早期来源，含大量 unknown；不能代表所有固件 |
| S2 | [mojyack/niz-kbd-util](https://github.com/mojyack/niz-kbd-util/tree/0a6d51f258cb0d61568e3a589d99ff8838a0d601) | [src/keycodes.txt](https://github.com/mojyack/niz-kbd-util/blob/0a6d51f258cb0d61568e3a589d99ff8838a0d601/src/keycodes.txt)、src/keymap.cpp、configs/example.niz | Linux C++ 工具；README 明确引用 S1，不能视为完全独立的码表验证 |
| S3 | [chenjr15/niz-tool-python](https://github.com/chenjr15/niz-tool-python/tree/29328f72277aecf559ba2ea2dca2f129fd7613c5) | [niz.py](https://github.com/chenjr15/niz-tool-python/blob/29328f72277aecf559ba2ea2dca2f129fd7613c5/niz.py) 的 HWCODE；178 被命名为 App Lock | README 明确为 S1 的 Python 版本，该额外名称尚未核实 |
| S4 | [NickCao/nizctl](https://github.com/NickCao/nizctl/tree/91aad9db8672595426c158704def428734109801) | [src/consts.rs](https://github.com/NickCao/nizctl/blob/91aad9db8672595426c158704def428734109801/src/consts.rs)、src/keyboard.rs | 数组索引为 NiZ 码，字符串是 QMK 转换目标；不等于标准 HID 数字表 |
| S5 | [cbingb666/niz-web](https://github.com/cbingb666/niz-web/tree/395a8f8e46ab677ecf30536c3e756ab7e68c2683) | [src/i18n/key-names.ts](https://github.com/cbingb666/niz-web/blob/395a8f8e46ab677ecf30536c3e756ab7e68c2683/src/i18n/key-names.ts)、src/protocol.ts、src/devices/legacy.ts、drivers/ATOM68 | 中文名称、宏延迟、原厂 .pro 导入和原厂样本；另有特定固件扩展 |
| S6 | [fitzsmith2000/niz-keyboard-web](https://github.com/fitzsmith2000/niz-keyboard-web/tree/6b387099d685d91368271c1791c0bbee9970a0ca) | [dist/keycodes.js](https://github.com/fitzsmith2000/niz-keyboard-web/blob/6b387099d685d91368271c1791c0bbee9970a0ca/dist/keycodes.js)、dist/protocol.js、README | 目标为 mini84v6pro / mini84EC(S) V2.3.3，不是本机 ATOM68；九组配置值得比较 |
| S7 | [jgilfillan/Niz-Plum-84EC-S-Pro-Ble-Non-RGB-manual](https://github.com/jgilfillan/Niz-Plum-84EC-S-Pro-Ble-Non-RGB-manual) | README 的快捷键、英文手册、Software/、custom keymaps/ 下的 .pro 样本 | 旧款 84EC(S) Pro-Ble，适合对照旧版行为和文件格式 |
| S8 | ATOM68 原厂客户端样本 | [68EC.exe](https://github.com/cbingb666/niz-web/blob/395a8f8e46ab677ecf30536c3e756ab7e68c2683/drivers/ATOM68/68EC.exe) 的静态字符串和动作初始化字段 | 客户端界面版本据参考研究为 1.1.4；本轮未执行程序 |
| S9 | NiZ 官方支持 | [下载入口](https://www.nizkeyboard.com/pages/firmware-upgrade)、[ATOM68 官方目录](https://drive.google.com/drive/folders/1pZXwjJQF72siBn3xtU-_dEqM77dDVuul)、[FAQ](https://www.nizkeyboard.com/blogs/news/keyboard-faq-solution) | 区分原版 68EC 与 68pro；FAQ 说明 Fn+M、键盘锁及系统模式 |
| S10 | USB-IF | [HID Usage Tables 1.7](https://www.usb.org/sites/default/files/hut1_7.pdf) | 核对输出用途；不能替代厂商内部码表 |

S1/S2/S3 之间存在明确的继承关系。几个项目出现相同条目只能说明代码沿用，不能替代原厂资料或实机验证。

## 已收集的功能范围

| 类别 | NiZ 参考范围 | 已收集内容 |
| --- | --- | --- |
| 普通键与导航 | 1–74、78–107 | Esc、F1–F12、字母、数字、标点、左右修饰键、方向、编辑键、小键盘 |
| 电源 | 75–77 | 唤醒、睡眠、电源 |
| 多媒体与应用 | 108–125 | 音轨、播放、音量、浏览器、邮件、计算器、我的电脑 |
| 鼠标 | 126–134、199 | 移动、左右中键、滚轮、双击候选 |
| 灯光 | 135–148、160–165 | 背光开关、效果、颜色、亮度、速度、记录槽；名称随客户端有差异 |
| NiZ 控制功能 | 149–159、166–178 | 触发行程、锁定、Fn、系统切换、M 编程模式、无线、节能、鼠标参数、重复与延迟 |
| 原厂样本补充 | 180、181 | 蓝牙设备 4/5 的界面候选，尚未证明本机支持五个通道 |
| 格式与布局扩展 | 200、204 | 宏延迟标记、ISO 额外键 |
| 其他型号的 Mac 功能 | 207–209、222–230 | 另行列出精确型号和固件限制，不能默认开放给 ATOM68 |

这里的范围是码表的组织方式。某个码存在于名称表，不表示所有型号都实现了它。

## 与截图相关的 NiZ 专用功能

| 功能 | NiZ 码（十进制 / 十六进制） | 说明与当前依据 |
| --- | --- | --- |
| 触发行程切换 | 149 / `0x95` | S1/S2/S5 与原厂名称相符；档位、毫米值和记忆行为按手册版本核对 |
| 键盘锁 | 150 / `0x96` | 原厂 FAQ 提及 Fn+Esc；不要与 USB 命令 D9 混为同一层编号 |
| Shift / ↑ 功能 | 151 / `0x97` | 早期码表条目；具体型号的切换/复用语义待核实 |
| Caps / Ctrl 互换 | 152 / `0x98` | 按键功能与操作系统普通 Ctrl 键分别记录 |
| Win 锁 / 鼠标锁 | 153 / `0x99`、154 / `0x9A` | 鼠标锁在当前原厂界面中的可用性待核对 |
| Win / Mac 模式 | 155 / `0x9B` | 原厂 FAQ 及手册有对应操作 |
| 右 Fn / 左 Fn | 156 / `0x9C`、166 / `0xA6` | 原厂字符串提示同一物理位置的三个层要同步设置 |
| 鼠标距离 / 时间 | 157 / `0x9D`、158 / `0x9E` | 老表使用 Unit Pixel/Unit Time；不同版本的参数档位有差异 |
| M 编程模式 | 159 / `0x9F` | 2023 手册写 Office + Program1/2/3；不应简化成固定的开/关两态 |
| 有线 / 无线切换 | 167 / `0xA7` | 需要无线硬件及相应固件 |
| 蓝牙槽 1/2/3 | 168–170 / `0xA8`–`0xAA` | 短按切换、长按配对是同一功能的不同操作 |
| Game / ECO | 171 / `0xAB`、172 / `0xAC` | S1/S2/S3/S5/S6 与原厂动作初始化相符 |
| 鼠标首延迟 | 173 / `0xAD` | 保留设置方式和版本差异，见下一节 |
| 按键重复速率 | 174 / `0xAE` | 不等于 USB 轮询率 |
| 按键响应延迟 | 175 / `0xAF` | 不等于键盘扫描周期 |

## 发现的差异，必须保留

### 原厂客户端与早期表的同码异名

S8 的 SHA-256 为 `f35bed0a90c81c63269c0e07838df9368b273732432b3b6b3dd535f51f0fd00c`，大小 2,452,480 字节。通过 32 位 PE 静态解码，将名称引用附近的动作字段与已知的 Fn、Game、ECO 等条目交叉核对后，得到以下候选。地址是该文件映像的 VA。

| 码 | 早期通用表（S1/S2） | S8 动作字段对应名称 | 字段赋值 VA / 名称引用 VA |
| --- | --- | --- | --- |
| 137 / `0x89` | 灯光演示 | 灯效切换 | `0x4271E5` / `0x42723F` |
| 138 / `0x8A` | 繁星 | 灯效颜色切换 | `0x42706A` / `0x4270C4` |
| 142 / `0x8E` | 呼吸顺序 − | 灯效频率 − | `0x427C4D` / `0x427CA7` |
| 143 / `0x8F` | 呼吸顺序 + | 灯效频率 + | `0x427AD4` / `0x427B2E` |
| 146 / `0x92` | 黄昏 / 极光 | 灯效方向 | `0x427DC6` / `0x427E20` |
| 176 / `0xB0` | USB 报告率 | 电池电量查询 | `0x426D5D` / `0x426DB7` |
| 177 / `0xB1` | 按键扫描周期 | Backspace 与反斜杠互换 | `0x427F3C` / `0x427F96` |
| 178 / `0xB2` | unknown；S3 标为 App Lock | 关机时间设置 | `0x425E8A` / `0x425EE0` |
| 180 / `0xB4` | unknown | 蓝牙设备 4 | `0x425D2E` / `0x425D84` |
| 181 / `0xB5` | unknown | 蓝牙设备 5 | `0x426BE2` / `0x426C3C` |

这些是**客户端静态候选**，尚未逐项追踪其最终 F0 写出数据流，也未验证用户的 1.3.1 软件及 V1.4.1 固件。它们足以说明通用表存在版本适配问题，不足以声明本机支持相应功能。不要把另一型号的 176 直接命名为本机 USB 报告率。

### 第三方代码中的转换差异

- S4 的 171/172 两项注释将 ECO/Game 的顺序写成了相反方向；其他表和 S8 为 171 Game、172 ECO。
- S4 的鼠标按钮 QMK 转换与 S1/S2 的左右中键名称有差异。QMK 名称在这里是输出转换目标，不能作为 NiZ 码值定义的唯一依据。
- S3 的 178 App Lock 尚无独立证据。当前完整表保留这个别名，同时列出 S8 的关机时间候选。
- S5 的 222–230 是其 ATOM66 修改固件 `66EC(RGB)BLe;V1.5.1-F.1;V1.0;` 的 Mac 扩展；207–209 也有精确原厂 ATOM66 版本边界。它们不是本机 ATOM68 通用功能。

### 手册与截图中的参数差异

截图的鼠标首延迟说明写 0–500ms、默认 500ms；2023 ATOM68 手册第 2 页写 0–400ms、默认 200ms，设置手势也不同。两者应分版本保存。

旧版 Epomaker 手册与 2023 原厂手册在触发行程档位、操作位置及记忆行为上也有不同描述；不能拼成一份统一参数表。

## 2023 ATOM68 手册核对记录

在 S5 的 [drivers/ATOM68/manuals/2023-06](https://github.com/cbingb666/niz-web/tree/395a8f8e46ab677ecf30536c3e756ab7e68c2683/drivers/ATOM68/manuals/2023-06) 中找到原厂有线、三模和 RGB 三模三份布局图及功能说明。三份均为两页 PDF，本轮已渲染并目视核对第 2 页。

| 文件名中的型号 | SHA-256 | 可用于核对 |
| --- | --- | --- |
| Atom68静电容有线键盘布局图及功能说明2023.05.20.pdf | `449e20f7528e5fb26e120bdbf59f9fcf9ac034d672b7b066818c5cc1c775a571` | 三组编程模式、鼠标模拟、参数、指示灯、USB/PS2、恢复操作 |
| Atom68静电容三模键盘布局图及功能说明2023.05.20.pdf | `4721f300751a8ea415f210792d0a8a76f2f85819ae98943c8bd89a1be14d3e26` | 另有蓝牙配对、切换、电量、Game/ECO、待机时间 |
| Atom68静电容RGB三模键盘布局图及功能说明2023.05.20.pdf | `133a9655e9273bb797ec10d1552f39962c1a464bb87a34cf64132397fbadaa66` | 另有灯效、背景/效果颜色、速度、亮度及蓝牙背光节能 |

这些 PDF 的文本提取存在字形映射问题，不能直接拿乱码当按键名称。本轮以渲染后的表格和图标为准。文件名日期与页面页首日期也应分别保存。

文档自身也有不一致：主文列 Office + Program1/2/3 四模式，恢复出厂一节仍写“三层 Office/Program1/Program2”。因此保留原始描述，不根据手册直接认定九组报文的分组顺序。

| 参数或功能 | 2023 手册中的记录 | 范围说明 |
| --- | --- | --- |
| 模式 | Office + Program1/2/3 | M 键轮换与指示灯次数有关；尚不能据此确定九组报文的组号顺序 |
| 触发档位 | 高/中/低，手册描述有记忆；恢复后中档 | 未给出本机每档的实测毫米值 |
| 重复速率 | ×1、×2、×4、×8 | 默认 ×1；与操作系统重复行为的关系待验证 |
| 响应延迟 | 500、300、100ms | 不应解释为整条 USB 链路延迟 |
| 鼠标点动距离 | 1、10、15、20、25、50 像素，默认 15 | 对应 2023 手册，区别于老版 Unit Pixel 说明 |
| 鼠标连动距离 | 1、2、3、4、5、6，默认 3 | 每次移动量 |
| 鼠标首延迟 | 0、100、200、300、400ms，默认 200 | 与用户截图存在差异 |
| 鼠标加速距离 | 10、15、20、25、30、35，默认 25 | 加速动作默认由 Fn+左 Shift 参与，功能位置可通过编程改变 |
| 滚轮点翻距离 | 1、5、8、10、12、15，默认 5 | 与滚轮上/下动作分别保存 |
| 无线待机时间 | 1/2/3 小时或不关机，默认 3 小时 | 手册注明有线模式下该设置无效；该设置手势尚未证明对应某个可重映射码 |
| RGB | 灯效、颜色、亮度、速度及节能 | 仅适用对应 RGB 硬件 |

原厂 FAQ 和手册中还有恢复出厂、USB/PS2 切换等组合操作。先保留为“操作手势”，不为它们随意分配一个未查证的内部码。

## 单键、组合、连发和宏的格式记录

S5 的协议实现与原厂研究将以下内容分开存储：

| 数据 | 当前参考定义 |
| --- | --- |
| F0 记录的 group / key | 载荷偏移 2/3；一基编号 |
| type | 偏移 4；0 为单/组合，1 为模拟击键，2–4 为三类宏 |
| 普通功能码 | type 0 的偏移 6 起；数量在偏移 5 |
| 模拟击键 | type 1 使用独立间隔、数量与按键序列 |
| 宏延迟 | `0xC8` / 200 在宏流中是延迟标记，后跟两字节延迟，不应作为普通按键显示 |
| 双击 | S5 的原厂 .pro 导入将 HWCode 199 展开为两个 130，不能直接推断所有固件都接受单字节 199 |

这里的偏移不包含 Windows 的外层 Report ID。三种宏的具体播放与释放语义需结合对应软件和固件，不能从普通键的名称表推断。

## 接下来应继续收集的证据

- 从用户截图对应的 1.3.1 原厂软件确认完整动作列表，重点核对 137/138/142/143/146/176–181。
- 将“物理键位、编程模式、Fn 层、功能码、参数、长按方式、支持型号/固件”分别记录。
- 对原厂样本中的候选码继续追踪 UI 到 HWCode / F0 的数据流，再安排独立的实机验收。
- 对比原厂 .pro 样本与只读配置记录，保留未知值；当前公开资料表不包含用户的私人键位快照。
- 持续收集 GitHub 的 issue、提交和不同型号的样本。项目名称相似不表示使用相同协议，例如 QINIZX 二键宏键盘不属于此 NiZ EC 系列。

## 补充阅读

- [Epomaker NiZ Plum 66/68 Extended Manual v1.0](https://m.media-amazon.com/images/I/81lXmBjwZoL.pdf)：旧版快捷键和编程软件操作，第 5–6 页与 2023 资料对照。
- [cho45 的早期逆向文章](https://coqso.lab.lowreal.net/2019/10/06/2)：解释物理键号与 .pro HWCODE 的区别；本轮网页正文获取受限，主要采用其已读取的 GitHub 实现。
- [S5 的 ATOM68 原厂研究](https://github.com/cbingb666/niz-web/blob/395a8f8e46ab677ecf30536c3e756ab7e68c2683/docs/atom68-research.md)：软件包来源、散列、报文及型号边界。

本轮仅归纳事实、数值和资料位置，未复制第三方实现或分发原厂 EXE/DLL/PDF。后续如需复用源代码，另行核对相应许可。
