import { Temporal } from "@js-temporal/polyfill"

import { today } from "./constructors"
import { epochDay } from "./day"
import { getViewerTzid } from "./local-zone"
import { dateInViewerZone, isAllDay, toViewerZonedDateTime } from "./projections"
import type { EventTime } from "./types"

/** App-level mirror of the RPC `TimeFormat` type. */
export type TimeFormat = "24h" | "12h"

type DatePartStyle = "short" | "long"

const weekdayFormatters: Record<DatePartStyle, Intl.DateTimeFormat> = {
  short: new Intl.DateTimeFormat("zh-CN", { weekday: "short", timeZone: "UTC" }),
  long: new Intl.DateTimeFormat("zh-CN", { weekday: "long", timeZone: "UTC" }),
}

const monthFormatters: Record<DatePartStyle, Intl.DateTimeFormat> = {
  short: new Intl.DateTimeFormat("zh-CN", { month: "short", timeZone: "UTC" }),
  long: new Intl.DateTimeFormat("zh-CN", { month: "long", timeZone: "UTC" }),
}

function epochMilliseconds(date: Temporal.PlainDate): number {
  return date.toZonedDateTime("UTC").epochMilliseconds
}

function yearPrefix(date: Temporal.PlainDate): string {
  return date.year !== today().year ? `${date.year}年` : ""
}

/** "YYYY-MM-DD" in the viewer's local zone. Used as a stable grouping key. */
export function formatDateKey(value: EventTime | Temporal.PlainDate): string {
  return (value instanceof Temporal.PlainDate ? value : dateInViewerZone(value)).toString()
}

export function formatWeekday(date: Temporal.PlainDate, style: DatePartStyle): string {
  return weekdayFormatters[style].format(epochMilliseconds(date))
}

export function formatMonth(date: Temporal.PlainDate, style: DatePartStyle): string {
  return monthFormatters[style].format(epochMilliseconds(date))
}

let timeFormatters: Partial<Record<TimeFormat, Intl.DateTimeFormat>> = {}
let timeFormattersTzid: string | undefined

function getTimeFormatter(timeFormat: TimeFormat): Intl.DateTimeFormat {
  const tzid = getViewerTzid()
  // Formatters bake in the timeZone, so drop the cache when the viewer's zone changes.
  if (timeFormattersTzid !== tzid) {
    timeFormatters = {}
    timeFormattersTzid = tzid
  }
  let f = timeFormatters[timeFormat]
  if (!f) {
    f = new Intl.DateTimeFormat("zh-CN", {
      hour: "2-digit",
      minute: "2-digit",
      hourCycle: timeFormat === "12h" ? "h12" : "h23",
      timeZone: tzid,
    })
    timeFormatters[timeFormat] = f
  }
  return f
}

export function formatTime(et: EventTime, timeFormat: TimeFormat): string {
  if (isAllDay(et)) return ""
  return getTimeFormatter(timeFormat).format(toViewerZonedDateTime(et).epochMilliseconds)
}

/**
 * Format a wallclock hour (0–23) and minute per the 12h/24h setting,
 * e.g. "15:30" (24h) or "下午3:30" (12h). Zone-agnostic — it formats a
 * time-of-day rather than an instant, so it's safe for time-picker option
 * labels where there is no underlying EventTime.
 */
export function formatWallclockTime(hour: number, minute: number, timeFormat: TimeFormat): string {
  const mm = String(minute).padStart(2, "0")
  if (timeFormat === "24h") return `${String(hour).padStart(2, "0")}:${mm}`
  const period = hour < 12 ? "上午" : "下午"
  const h12 = hour % 12 === 0 ? 12 : hour % 12
  return `${period}${h12}:${mm}`
}

/** 中文日期与简写星期；非今年的日期显示年份。 */
export function formatShortDate(value: EventTime | Temporal.PlainDate): string {
  const date = value instanceof Temporal.PlainDate ? value : dateInViewerZone(value)
  return `${formatDayMonth(date)} ${formatWeekday(date, "short")}`
}

/** 中文日期与完整星期；非今年的日期显示年份。 */
export function formatLongDate(value: EventTime | Temporal.PlainDate): string {
  const date = value instanceof Temporal.PlainDate ? value : dateInViewerZone(value)
  return `${formatDayMonth(date)} ${formatWeekday(date, "long")}`
}

/** 中文月日；非今年的日期显示年份。 */
export function formatDayMonth(date: Temporal.PlainDate): string {
  return `${yearPrefix(date)}${date.month}月${date.day}日`
}

/** "Today" / "Tomorrow" / "Yesterday" / weekday name. */
export function getRelativeDayLabel(value: EventTime | Temporal.PlainDate): string {
  const date = value instanceof Temporal.PlainDate ? value : dateInViewerZone(value)
  const diffDays = epochDay(date) - epochDay(today())
  if (diffDays === 0) return "今天"
  if (diffDays === 1) return "明天"
  if (diffDays === -1) return "昨天"
  return formatWeekday(date, "long")
}
