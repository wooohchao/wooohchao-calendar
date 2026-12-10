import { describe, expect, it } from "vitest"

import { getChinaHoliday, hasChinaHolidayYear } from "@/lib/china-holidays"

describe("中国节假日", () => {
  it("区分国庆放假与跨月调休补班", () => {
    expect(getChinaHoliday("2026-10-01")).toMatchObject({ name: "国庆节", isOffDay: true })
    expect(getChinaHoliday("2026-09-20")).toMatchObject({ name: "国庆节", isOffDay: false })
    expect(getChinaHoliday("2026-10-10")).toMatchObject({ name: "国庆节", isOffDay: false })
  })

  it("包含完整春节和中秋假期", () => {
    for (let day = 15; day <= 23; day++) {
      expect(getChinaHoliday(`2026-02-${day}`)).toMatchObject({ name: "春节", isOffDay: true })
    }
    expect(getChinaHoliday("2026-02-28")).toMatchObject({ isOffDay: false })
    expect(getChinaHoliday("2026-09-25")).toMatchObject({ name: "中秋节", isOffDay: true })
  })

  it("普通日期不伪造假期，未收录年份明确返回不可用", () => {
    expect(getChinaHoliday("2026-09-21")).toBeUndefined()
    expect(hasChinaHolidayYear(2015)).toBe(true)
    expect(hasChinaHolidayYear(2026)).toBe(true)
    expect(hasChinaHolidayYear(2027)).toBe(false)
    expect(getChinaHoliday("2027-10-01")).toBeUndefined()
  })
})
