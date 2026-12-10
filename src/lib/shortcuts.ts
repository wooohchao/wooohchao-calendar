// Single source of truth for keyboard shortcuts.

export interface ShortcutBinding {
  keys: string
  type: "char" | "hotkey"
  allowShift?: boolean
  hidden?: boolean
  // react-hotkeys-hook ignores hotkeys inside inputs by default; opt in per binding.
  enableOnFormTags?: boolean
}

export interface ShortcutDef {
  id: string
  group: ShortcutGroup
  label: string
  bindings: readonly ShortcutBinding[]
}

export const SHORTCUT_GROUPS = ["导航", "视图", "通用"] as const
export type ShortcutGroup = (typeof SHORTCUT_GROUPS)[number]

export const SHORTCUTS = [
  {
    id: "next-day",
    group: "导航",
    label: "下一天",
    bindings: [
      { keys: "right", type: "hotkey" },
      { keys: "l", type: "char" },
    ],
  },
  {
    id: "prev-day",
    group: "导航",
    label: "上一天",
    bindings: [
      { keys: "left", type: "hotkey" },
      { keys: "h", type: "char" },
    ],
  },
  {
    id: "next-week",
    group: "导航",
    label: "下一周",
    bindings: [
      { keys: "down", type: "hotkey" },
      { keys: "j", type: "char" },
    ],
  },
  {
    id: "prev-week",
    group: "导航",
    label: "上一周",
    bindings: [
      { keys: "up", type: "hotkey" },
      { keys: "k", type: "char" },
    ],
  },
  {
    id: "next-month",
    group: "导航",
    label: "下个月",
    bindings: [{ keys: "ctrl+d", type: "hotkey" }],
  },
  {
    id: "prev-month",
    group: "导航",
    label: "上个月",
    bindings: [{ keys: "ctrl+u", type: "hotkey" }],
  },
  {
    id: "next-event",
    group: "导航",
    label: "下一个日程",
    bindings: [{ keys: "tab", type: "hotkey" }],
  },
  {
    id: "prev-event",
    group: "导航",
    label: "上一个日程",
    bindings: [{ keys: "shift+tab", type: "hotkey" }],
  },
  {
    id: "today",
    group: "导航",
    label: "回到今天",
    bindings: [{ keys: "t", type: "char" }],
  },
  {
    id: "go-to-date",
    group: "导航",
    label: "跳转到日期…",
    bindings: [{ keys: ".", type: "char" }],
  },
  {
    id: "month",
    group: "视图",
    label: "显示月视图",
    bindings: [{ keys: "m", type: "char" }],
  },
  {
    id: "board",
    group: "视图",
    label: "显示看板视图",
    bindings: [{ keys: "b", type: "char" }],
  },
  {
    id: "week",
    group: "视图",
    label: "显示周视图",
    bindings: [{ keys: "w", type: "char" }],
  },
  {
    id: "switch-group",
    group: "视图",
    label: "切换日历分组",
    bindings: [{ keys: "g", type: "char" }],
  },
  {
    id: "toggle-sidebar",
    group: "视图",
    label: "切换侧边栏",
    bindings: [{ keys: "ctrl+b", type: "hotkey" }],
  },
  {
    id: "search",
    group: "通用",
    label: "搜索",
    bindings: [
      { keys: "mod+f", type: "hotkey", hidden: true },
      { keys: "mod+p", type: "hotkey", hidden: true },
      { keys: "/", type: "char", allowShift: true },
    ],
  },
  {
    id: "compose-event",
    group: "通用",
    label: "新建日程",
    bindings: [{ keys: "c", type: "char" }],
  },
  {
    id: "add-event",
    group: "通用",
    label: "在选定日期添加日程",
    bindings: [{ keys: "a", type: "char" }],
  },
  {
    id: "duplicate-event",
    group: "通用",
    label: "复制选中日程",
    bindings: [{ keys: "d", type: "char" }],
  },
  {
    id: "toggle-invites",
    group: "通用",
    label: "切换邀请列表",
    bindings: [{ keys: "i", type: "char" }],
  },
  {
    id: "sync",
    group: "通用",
    label: "立即同步",
    bindings: [{ keys: "s", type: "char" }],
  },
  {
    id: "settings",
    group: "通用",
    label: "打开设置",
    bindings: [{ keys: "mod+comma", type: "hotkey" }],
  },
  {
    id: "toggle-theme",
    group: "通用",
    label: "切换主题",
    bindings: [{ keys: "mod+shift+t", type: "hotkey" }],
  },
  {
    id: "shortcuts",
    group: "通用",
    label: "显示快捷键",
    bindings: [{ keys: "?", type: "char", allowShift: true }],
  },
  {
    id: "command-palette",
    group: "通用",
    label: "打开命令面板",
    // enableOnFormTags so mod+k works (and toggles closed) while an input is focused.
    bindings: [{ keys: "mod+k", type: "hotkey", enableOnFormTags: true }],
  },
] as const satisfies readonly ShortcutDef[]

export type ShortcutId = (typeof SHORTCUTS)[number]["id"]
