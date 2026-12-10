import { Temporal } from "@js-temporal/polyfill"
import { describe, expect, it } from "vitest"

import { formatDayMonth, formatLongDate, formatMonth, formatWeekday } from "@/lib/event-time"

describe("中文日期", () => {
  const date = Temporal.PlainDate.from("2026-10-01")

  it("以中文年月日和星期显示日期", () => {
    expect(formatMonth(date, "long")).toBe("十月")
    expect(formatWeekday(date, "long")).toBe("星期四")
    expect(formatDayMonth(date)).toContain("10月1日")
    expect(formatLongDate(date)).toContain("10月1日 星期四")
  })
})
