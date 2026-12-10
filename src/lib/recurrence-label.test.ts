import { RRule } from "rrule"
import { expect, it } from "vitest"

import { formatRecurrence } from "@/lib/recurrence-label"

it("重复规则保留星期与次数并显示中文", () => {
  const text = formatRecurrence(
    new RRule({ freq: RRule.WEEKLY, byweekday: [RRule.MO, RRule.FR], count: 5 }),
  )
  expect(text).toContain("星期一")
  expect(text).toContain("星期五")
  expect(text).toContain("5 次")
  expect(text).not.toMatch(/every|Monday|Friday|times/)
})

it("重复规则显示完整中文截止日期", () => {
  const text = formatRecurrence(
    new RRule({ freq: RRule.DAILY, until: new Date(Date.UTC(2026, 9, 1)) }),
  )
  expect(text).toContain("2026年10月1日")
})
