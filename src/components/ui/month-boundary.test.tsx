import { Temporal } from "@js-temporal/polyfill"
import { renderToStaticMarkup } from "react-dom/server"
import { expect, it } from "vitest"

import { MonthBoundary } from "./month-boundary"

it.each([0, 1, 2, 3, 4, 5, 6])("月初在第 %i 列时沿日期格绘制完整阶梯线", (column) => {
  const first = Temporal.PlainDate.from("2026-10-01")
  const html = renderToStaticMarkup(<MonthBoundary weekStart={first.subtract({ days: column })} />)
  expect(html).toContain('data-month-boundary="2026-10-01"')
  expect(html).toContain(column === 0 ? 'd="M 0 0 H 7"' : `d="M 0 1 H ${column} V 0 H 7"`)
  expect(html).toContain("pointer-events-none")
})

it("普通周不画线，闰年二月及跨年按真实月长定位", () => {
  expect(
    renderToStaticMarkup(<MonthBoundary weekStart={Temporal.PlainDate.from("2026-09-07")} />),
  ).toBe("")
  expect(
    renderToStaticMarkup(<MonthBoundary weekStart={Temporal.PlainDate.from("2028-02-28")} />),
  ).toContain('d="M 0 1 H 2 V 0 H 7"')
  expect(
    renderToStaticMarkup(<MonthBoundary weekStart={Temporal.PlainDate.from("2026-12-28")} />),
  ).toContain('data-month-boundary="2027-01-01"')
})
