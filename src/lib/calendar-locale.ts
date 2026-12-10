import type { Labels } from "react-day-picker"

function dateLabel(date: Date, modifiers?: { today?: boolean; selected?: boolean }): string {
  const dateText = date.toLocaleDateString("zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long",
  })
  return `${modifiers?.today ? "今天，" : ""}${dateText}${modifiers?.selected ? "，已选择" : ""}`
}

// react-day-picker 的日期 locale 不会翻译其默认英文无障碍标签。
export const chineseCalendarLabels: Partial<Labels> = {
  labelNext: () => "下个月",
  labelPrevious: () => "上个月",
  labelDayButton: dateLabel,
  labelGridcell: dateLabel,
  labelMonthDropdown: () => "选择月份",
  labelYearDropdown: () => "选择年份",
  labelNav: () => "月份导航",
  labelWeekNumber: (week) => `第 ${week} 周`,
  labelWeekNumberHeader: () => "周数",
}
