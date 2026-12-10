import { Temporal } from "@js-temporal/polyfill"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { LunarLabel } from "@/components/ui/lunar-label"

import { TopLeftDate } from "./TopLeftDate"

function renderDate(dateKey: string) {
  const date = Temporal.PlainDate.from(dateKey)
  return renderToStaticMarkup(
    <TopLeftDate
      day={{ date, dateKey, isToday: false, isWeekend: date.dayOfWeek > 5 }}
      isActive={false}
      dimmed={false}
      onClick={() => {}}
      startCreateDrag={() => {}}
    />,
  )
}

it("公历月初与完整农历分别标明，节假日使用独立简写", () => {
  const html = renderDate("2026-10-01")
  expect(html).toContain(">10月1日<")
  expect(html).toContain(">农历八月廿一<")
  expect(html).toContain(">国庆·休<")
})

it("农历月初标明初一，不会被误读成公历月份", () => {
  const html = renderDate("2026-10-10")
  expect(html).toContain(">10<")
  expect(html).toContain(">农历九月初一<")
  expect(html).toContain(">国庆·班<")
})

it("春节名称不被缩成单字，农历保留闰月", () => {
  expect(renderDate("2026-02-17")).toContain(">春节·休<")
  expect(renderDate("2025-07-25")).toContain(">农历闰六月初一<")
})

it("迷你日历继续用农历简写和完整悬停说明", () => {
  const html = renderToStaticMarkup(<LunarLabel date={Temporal.PlainDate.from("2026-10-10")} />)
  expect(html).toContain(">九月<")
  expect(html).toContain('title="农历丙午年九月初一"')
})

it("日期头子内容不拦截拖选，外层仍提供完整悬停信息", () => {
  const html = renderDate("2026-10-01")
  expect(html).toContain('class="pointer-events-none flex flex-wrap')
  expect(html).toContain('class="pointer-events-none flex min-w-0 justify-end')
  expect(html).toContain('title="2026年10月1日，农历丙午年八月廿一，国庆节 · 放假"')
})
