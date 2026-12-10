# calendar

<p align="center">
  <img src="website/public/app-icon.png" alt="renCal" width="100" />
</p>

<p align="center">
  <a href="https://rencal.org">rencal.org</a> · <a href="#install">install</a> · <a href="https://rencal.org/docs/installation/">docs</a>
</p>

<p align="center">
  <a href="LICENSE"><img src="https://img.shields.io/badge/license-MIT-666666?labelColor=333333" alt="MIT license" /></a>
  <a href="https://github.com/t4t5/rencal/releases/latest"><img src="https://img.shields.io/github/v/release/t4t5/rencal?label=release&labelColor=333333&color=666666" alt="latest release" /></a>
  <a href="https://aur.archlinux.org/packages/rencal-bin"><img src="https://img.shields.io/aur/version/rencal-bin?label=aur&labelColor=333333&color=666666" alt="AUR version" /></a>
</p>

---

https://github.com/user-attachments/assets/cb64fe4e-c546-4f7b-b1c3-51692850847f

<p align="center">
  <b>Modern, open-source calendar app. Built for Omarchy.</b><br>
  Syncs with Google, iCloud, Outlook, and CalDAV using <a href="https://caldir.org">Caldir</a>.
</p>

## 中文定制版

- 应用显示名称为 calendar，沿用 renCal 的数据目录、标识和协议，保留现有日程与账户。
- 默认简体中文界面、日期显示与 macOS 菜单；已移除上游自动更新与下载安装。
- 内置 2015–2026 年中国大陆放假和调休补班标记，支持离线查看。
- 显示中国农历、干支年与闰月；主月历公历在上、完整农历在下，节假日独立显示，年月标题统一用数字月份；macOS 月历采用原生连续滚动。
- 左键点击 macOS 菜单栏图标可在当前桌面及其他应用的全屏空间弹出 MacCalendar 风格的双行迷你月历，日期按周连续滚动，年月与星期栏固定，底部按钮一键打开主日历。
- 点击迷你日历年月可快速跳转、切换农历及节假日显示；主月视图与迷你日历共用主题色阶梯月份分隔线。
- 右键点击菜单栏图标可打开主日历或退出 calendar。
- 关闭或最小化主窗口后收起到状态栏，隐藏 Dock 图标和窗口缩略图；重新打开主日历时恢复 Dock 图标。
- 设置 → 通用 → 开机自启动，可控制登录电脑后静默运行，仅显示菜单栏图标；macOS 建议先安装到 `/Applications/calendar.app` 再开启。
- 迷你日历右下角可拖动调整大小；同次运行中重新打开保留尺寸。

使用方式、数据更新及本地构建命令见 [中文日历说明](docs/chinese-calendar.md)。

### 仓库管理

本项目 fork 自 [t4t5/rencal](https://github.com/t4t5/rencal)，个人仓库为 [wooohchao/wooohchao-calendar](https://github.com/wooohchao/wooohchao-calendar)。保留上游历史及 MIT 许可，中文与 macOS 定制在个人仓库的默认分支 `feat/macos-calendar` 维护；`main` 保留 fork 时的上游内容。

- `origin`：`git@github.com:wooohchao/wooohchao-calendar.git`，用于推送自己的修改。
- `upstream`：`git@github.com:t4t5/rencal.git`，用于获取上游更新。

```bash
git push origin feat/macos-calendar
git fetch upstream
```

## Features

- **Local-first** — Your events are stored as plaintext `.ics` files. Human-readable and agent-friendly.
- **Connect any provider** — Works with your existing Google, iCloud, Outlook or CalDAV account.
- **Natural-language input** — e.g. "lunch with Sarah tomorrow at 1pm".
- **Keyboard-driven** — Vim motions (`hjkl`) for navigation. See all shortcuts with <kbd>?</kbd>.
- **Themes** — Tokyo Night, Catppuccin Latte... It syncs with your Omarchy theme!

## Install

### Omarchy / Arch Linux (AUR)

```bash
yay -S rencal-bin
```

### Linux (deb/rpm/AppImage)

Download from the [Download page](https://rencal.org/download/).

### macOS

Download the latest `.dmg` from the [Download page](https://rencal.org/download/), open it, and drag renCal to `/Applications`.

### NixOS

```bash
nix profile install github:t4t5/rencal/v0.x.y
```

## Docs

See the [renCal documentation](https://rencal.org/docs/installation/).

## Screenshots

| Month view                                                                                     | Week view                                                                                     |
| ---------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Month view](https://github.com/user-attachments/assets/72b2ba23-5503-4558-b018-0cb4ab97d0c9) | ![Week view](https://github.com/user-attachments/assets/9c209e19-53fd-440a-8278-13ca3ba13fc8) |

| Theme: Gruvbox                                                                              | Theme: Catpuccin Light                                                                              | Theme: Hackerman                                                                              |
| ------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| ![Gruvbox](https://github.com/user-attachments/assets/f1e4560c-1680-4800-90e2-b68f001bd5ed) | ![Catpuccin Light](https://github.com/user-attachments/assets/6e25d158-10d1-46f9-9355-2bc5ec20d398) | ![Hackerman](https://github.com/user-attachments/assets/cdda52df-8e8c-46c8-b601-6eef66abce2b) |

| Connect account                                                                                     | Theme selector                                                                                     |
| --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------- |
| ![Connect account](https://github.com/user-attachments/assets/24899b23-d64f-4395-96e7-ca4acc14a4e9) | ![Theme selector](https://github.com/user-attachments/assets/86f0460f-6e71-48f4-b78a-8cfad3b602ab) |

## Development

Use [`just`](https://just.systems/) to access handy development commands.

```bash
just dev
```

The first run downloads the caldir provider binaries for your platform.
Later runs reuse the binaries in `src-tauri/providers/`.
