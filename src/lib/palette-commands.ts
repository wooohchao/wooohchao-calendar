import { ShortcutId } from "@/lib/shortcuts"

export const COMMAND_GROUPS = ["日历", "视图", "导航", "通用"] as const
export type CommandGroup = (typeof COMMAND_GROUPS)[number]

export type PaletteSubmenu = "themes" | "calendar-groups"

// Special sub-pages that drive their own dynamic content (no static SubmenuConfig).
export type PalettePage = "go-to-date"

export type PaletteCommandId = ShortcutId | "toggle-week-numbers"

export interface PaletteCommand {
  id: PaletteCommandId
  group: CommandGroup
  // Override of the shortcut's label in the palette:
  label?: string
  // Drills into a static, filterable list:
  submenu?: PaletteSubmenu
  // Drills into a special dynamic page (no SubmenuConfig):
  page?: PalettePage
}

export interface SubmenuConfig {
  heading: string
  placeholder: string
  empty: string
  items: readonly { id: string; label: string }[]
  activeId: string
  onSelect: (id: string) => void
}

export const PALETTE_COMMANDS: readonly PaletteCommand[] = [
  { id: "add-event", group: "日历" },
  { id: "duplicate-event", group: "日历" },
  { id: "search", group: "日历", label: "搜索日程…" },
  { id: "month", group: "视图" },
  { id: "week", group: "视图" },
  { id: "board", group: "视图" },
  { id: "toggle-week-numbers", group: "视图", label: "切换周数显示" },
  {
    id: "switch-group",
    group: "视图",
    label: "切换日历分组…",
    submenu: "calendar-groups",
  },
  { id: "go-to-date", group: "导航", label: "跳转到日期…", page: "go-to-date" },
  { id: "today", group: "导航" },
  { id: "toggle-theme", group: "通用", label: "选择主题…", submenu: "themes" },
  { id: "settings", group: "通用" },
  { id: "shortcuts", group: "通用" },
]
