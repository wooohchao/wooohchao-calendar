import type { Temporal } from "@js-temporal/polyfill"

const formatter = new Intl.DateTimeFormat("zh-CN-u-ca-chinese", {
  timeZone: "UTC",
  year: "numeric",
  month: "long",
  day: "numeric",
})
const days = [
  "初一",
  "初二",
  "初三",
  "初四",
  "初五",
  "初六",
  "初七",
  "初八",
  "初九",
  "初十",
  "十一",
  "十二",
  "十三",
  "十四",
  "十五",
  "十六",
  "十七",
  "十八",
  "十九",
  "二十",
  "廿一",
  "廿二",
  "廿三",
  "廿四",
  "廿五",
  "廿六",
  "廿七",
  "廿八",
  "廿九",
  "三十",
]

/** 按公历日期转换农历，提供初一月份简写、完整月日及含干支年的日期，保留闰月。 */
export function getLunarDate(date: Temporal.PlainDate): {
  short: string
  monthDay: string
  full: string
} {
  // 日期不是事件时间：固定 UTC 格式化同一日期，避免本机时区移动到前一天。
  const parts = formatter.formatToParts(date.toZonedDateTime("UTC").epochMilliseconds)
  const month = parts.find((part) => part.type === "month")!.value
  const value = parts.find((part) => part.type === "day")!.value
  // WebKit 返回“初一／十五”，V8 返回“1／15”，两种平台结果统一为中文。
  const day = /^\d+$/.test(value) ? days[Number(value) - 1] : value
  const year = parts.find((part) => String(part.type) === "yearName")!.value
  return {
    short: day === "初一" ? month : day,
    monthDay: `${month}${day}`,
    full: `${year}年${month}${day}`,
  }
}
