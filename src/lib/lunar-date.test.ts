import { Temporal } from "@js-temporal/polyfill"
import { describe, expect, it, vi } from "vitest"

import { getLunarDate } from "./lunar-date"

describe("中国农历", () => {
  it.each([
    ["2026-02-17", "初一", "正月", "丙午年正月初一"],
    ["2026-09-25", "十五", "十五", "丙午年八月十五"],
  ])("兼容 WebKit 返回中文农历日：%s", (dateKey, day, short, full) => {
    const date = Temporal.PlainDate.from(dateKey)
    const parts = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
      timeZone: "UTC",
      year: "numeric",
      month: "long",
      day: "numeric",
    }).formatToParts(date.toZonedDateTime("UTC").epochMilliseconds)
    const spy = vi
      .spyOn(Intl.DateTimeFormat.prototype, "formatToParts")
      .mockReturnValue(parts.map((part) => (part.type === "day" ? { ...part, value: day } : part)))
    try {
      expect(getLunarDate(date)).toEqual({ short, monthDay: full.split("年")[1], full })
    } finally {
      spy.mockRestore()
    }
  })
  it("春节按农历新年切换干支，初一显示月份", () => {
    expect(getLunarDate(Temporal.PlainDate.from("2026-02-16"))).toEqual({
      short: "廿九",
      monthDay: "腊月廿九",
      full: "乙巳年腊月廿九",
    })
    expect(getLunarDate(Temporal.PlainDate.from("2026-02-17"))).toEqual({
      short: "正月",
      monthDay: "正月初一",
      full: "丙午年正月初一",
    })
  })

  it("中秋显示八月十五，保留闰月", () => {
    expect(getLunarDate(Temporal.PlainDate.from("2026-09-25"))).toEqual({
      short: "十五",
      monthDay: "八月十五",
      full: "丙午年八月十五",
    })
    expect(getLunarDate(Temporal.PlainDate.from("2025-07-25"))).toEqual({
      short: "闰六月",
      monthDay: "闰六月初一",
      full: "乙巳年闰六月初一",
    })
  })
})
