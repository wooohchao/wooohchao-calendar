# 中文日历与菜单栏

## 使用方式

- 应用显示名与 macOS 应用包改为 `calendar`；内部 bundle identifier `org.ren.rencal`、数据目录和深链协议保留，已有数据无需迁移。
- 应用界面、日期、设置和 macOS 应用菜单默认显示简体中文；保留原有日程数据、账户和同步方式。
- 月视图、周视图及左侧迷你日历显示中国大陆放假、调休补班。红色“休”表示放假，蓝色“班”表示补班，悬停可查看名称。
- 主月视图日期分两行：上行突出公历数字，每月首日显示 `10月1日`；下行用灰色显示 `农历八月廿一`、`农历九月初一`，支持闰月。节假日独立放左上角，如 `国庆·休`、`国庆·班`，悬停显示全称。窄列允许上行换行，农历过长时省略并保留完整悬停说明。
- 主侧栏和迷你日历标题使用数字年月，如 `2026年10月`；迷你日期保持公历／农历双行简写，农历初一显示月份，底部所选日期显示完整农历干支年、月、日。
- macOS 月历采用原生连续滚动，不再强制吸附到整周或在月初停止；“今天”和日期跳转继续保留。
- macOS 启动后在菜单栏显示六圆点日历图标，沿用提供的透明原图，使用系统托盘默认的 18pt 画布显示，由系统适配明暗颜色。左键在当前桌面或其他应用的全屏空间打开、收起迷你月历，不主动激活整个应用或切回主日历所在桌面；右键显示“打开主日历”和“退出 calendar”菜单。
- 迷你窗口采用固定年月标题、固定星期栏及连续周日期区：双行公历／农历、今天／选中态及休班角标；底部按钮保持可见。日期连续排列，跨月不重复、不留空白月份块；支持上下滚动、选择日期和回到今天；底部“打开主日历”恢复并聚焦主窗口。点击窗口外或按 Esc 收起。
- 点击迷你窗口顶部年月可选择年份、月份快速跳转，并切换农历、节假日与调休显示；显示偏好保存在本机。上下箭头将相邻月份的月中周居中显示，标题跟随日期视口中央周的中间日期，跨月周前增加 28pt 留白及月份标签，跨年标签包含年份。
- 主月视图与迷你日历共用主题色阶梯分隔线，沿跨月周日期格的上沿、月初竖边和下沿标记月份边界。
- 右下角缩放手柄可拖动调整迷你窗口，聚焦手柄后也可用方向键每次调整 20 逻辑点；最小 300×400 逻辑点；同次运行中重新打开保留尺寸，重启应用恢复默认 360×480。窗口增高显示更多月份，增宽后日期列均分；迷你窗口不显示周数以保证最小宽度下七列完整。
- 关闭或最小化主窗口后隐藏 Dock 图标和最小化窗口缩略图，只保留菜单栏入口；从迷你日历或右键菜单重新打开主日历时恢复 Dock 图标；通过状态栏右键菜单、应用菜单中的“退出 calendar”或 ⌘Q 完全退出。
- 设置 → 通用 → 开机自启动：先将应用放在 `/Applications/calendar.app` 等固定位置，再开启登录启动；登录后静默启动，仅显示菜单栏图标，不弹出主日历和 Dock 图标；手动打开应用仍显示主日历。关闭开关会移除启动项。macOS 使用官方 Tauri 自启动插件的 LaunchAgent，状态从系统读取，不随应用重启强制开启；移动应用后需关闭再开启以更新路径；已开启的旧启动项会在运行新版时保留开关状态并补上 `--background` 参数。
- 设置 → 日历：分组和日历使用相同的顶部留白、标题高度及行间距，空日历提示与分组首行对齐。
- 自然语言解析仍沿用上游的英文语法；中文日程标题可正常输入，并通过日期、时间控件设置行程。
- 已移除上游版本检查、更新弹窗和下载安装能力；需要更新时从本项目源码重新构建。

## 节假日数据

数据位于 `src/data/china-holidays/`，与参考项目 MacCalendar 使用同一份 [NateScarlet/holiday-cn](https://github.com/NateScarlet/holiday-cn) 数据，当前收录 **2015–2026 年**。每份 JSON 保留上游来源和国务院通知链接，应用启动时本地加载，无需订阅或联网，也不会向个人日历写入节假日日程。

2026 年安排已对照[国务院办公厅通知](https://www.gov.cn/gongbao/2025/issue_12406/202511/content_7048922.html)核对：春节 2 月 15–23 日，中秋 9 月 25–27 日，国庆 10 月 1–7 日，国庆调休补班为 9 月 20 日、10 月 10 日。

未收录年份显示“节假日数据尚未收录”，不会把“没有数据”误称为“没有假期”。后续年份公布后，将同格式年度 JSON 加入该目录并重新构建即可；本版不会自动下载年度更新。节气和自定义菜单栏日期格式不在本次改动中。

## 农历验证

农历使用系统 `Intl` 的中国历法转换，不依赖年度节假日文件。日期固定为 UTC 日历日进行格式化，避免本机时区将日期移到前一天；兼容 WebKit 返回中文农历日与 V8 返回数字日的差异。

春节、八月十五及闰六月用例对照香港天文台的 [2026 年对照表](https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2026.pdf)和 [2025 年对照表](https://www.hko.gov.hk/tc/gts/time/calendar/pdf/files/2025.pdf)。

## 实现位置

- `src/lib/event-time/display.ts`：中文日期、星期及时间显示。
- `src/lib/china-holidays.ts`、`src/components/ui/holiday-label.tsx`：共用节假日索引及展示。
- `src/windows/TrayWindow.tsx`：复用已有迷你月历、主题和设置的独立窗口。
- `src/components/sidebar/minical/ScrollingCalendar.tsx`：连续周虚拟列表、固定年月／星期栏、显示配置及日期键盘导航。
- `src/components/ui/month-boundary.tsx`：主月视图与迷你窗口共用的阶梯月份边界。
- `src-tauri/src/tray.rs`：针对 macOS 27，仅在右键展示期间绑定原生菜单，避免旧版 tray-icon 永久绑定菜单吞掉左键事件（[上游修复](https://github.com/tauri-apps/tray-icon/pull/365)）；升级到包含该修复的依赖后可移除对应适配代码。通过 AppKit `canJoinAllApplications`（macOS 13+）、`fullScreenAuxiliary` 和 `canJoinAllSpaces` 允许迷你窗口加入其他应用的全屏空间；弹出时不调用会激活整个应用的 `set_focus`。macOS 高分辨率模板图标、可缩放窗口及定位；使用 AppKit 逻辑坐标按点击所在屏幕限制窗口边界，支持不同缩放比例的显示器。
- `src/lib/api/autostart.ts`、`src-tauri/capabilities/autostart.json`：官方自启动插件接口，仅设置窗口具有读取和修改启动项权限。
- `src/lib/api/windows.ts`、`src-tauri/capabilities/tray.json`：主窗口恢复与迷你窗口权限。

## 开发与验证

```bash
pnpm install --frozen-lockfile
scripts/install-caldir-providers.sh
pnpm typecheck
pnpm lint
pnpm find:unused-exports
NODE_OPTIONS=--no-experimental-webstorage pnpm test
cargo check --workspace --manifest-path src-tauri/Cargo.toml
cargo clippy --workspace --manifest-path src-tauri/Cargo.toml -- -D warnings
cargo test --workspace --manifest-path src-tauri/Cargo.toml
pnpm tauri build --bundles app
```

Node 24 下测试需禁用实验性 Web Storage，避免它覆盖 happy-dom 的 `localStorage`；应用运行不需要该参数。已安装 `just` 时仍可使用仓库原有 `just check`、`just test`。

发行版应用产物位于 `src-tauri/target/release/bundle/macos/calendar.app`。在构建命令加入 `--debug` 可生成调试构建，产物位于 `src-tauri/target/debug/bundle/macos/calendar.app`。当前构建未做 Apple 开发者公证；不自动覆盖 `/Applications` 中的已有应用。
