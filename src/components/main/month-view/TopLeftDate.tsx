import { Temporal } from "@js-temporal/polyfill"
import type { PointerEvent as ReactPointerEvent } from "react"

import { HolidayLabel } from "@/components/ui/holiday-label"
import { LunarLabel } from "@/components/ui/lunar-label"

import type { MonthDay } from "@/hooks/cal-events/useMonthGrid"
import { getChinaHoliday } from "@/lib/china-holidays"
import { getLunarDate } from "@/lib/lunar-date"
import { cn } from "@/lib/utils"

export function TopLeftDate({
  day,
  isActive,
  dimmed,
  onClick,
  startCreateDrag,
  weekNumber,
}: {
  weekNumber?: number
  day: MonthDay
  isActive: boolean
  dimmed: boolean
  onClick: () => void
  startCreateDrag: (day: Temporal.PlainDate, event: ReactPointerEvent<HTMLElement>) => void
}) {
  const holiday = getChinaHoliday(day.dateKey)
  const holidayDescription = holiday
    ? `，${holiday.name} · ${holiday.isOffDay ? "放假" : "补班"}`
    : ""
  return (
    <div
      className={cn(
        "numerical flex min-w-0 flex-col gap-1 px-1.5 py-1.5 cursor-default border-r border-divider last:border-r-0",
        day.isWeekend && "bg-weekend",
        isActive && "bg-accent",
      )}
      title={`${day.date.year}年${day.date.month}月${day.date.day}日，农历${getLunarDate(day.date).full}${holidayDescription}`}
      data-drop-day={day.dateKey}
      data-drop-zone="day"
      onClick={onClick}
      onPointerDown={(event) => startCreateDrag(day.date, event)}
    >
      <div className="pointer-events-none flex flex-wrap items-center justify-between gap-1">
        <div className="flex min-w-0 items-center gap-1">
          {weekNumber !== undefined && (
            <span
              className="pointer-events-none text-[10px] text-muted-foreground"
              aria-label={`第${weekNumber}周`}
            >
              {weekNumber}
            </span>
          )}
          <HolidayLabel dateKey={day.dateKey} brief />
        </div>
        <span
          className={cn(
            "pointer-events-none ml-auto flex h-6 min-w-6 shrink-0 items-center justify-center whitespace-nowrap px-1 text-sm font-semibold",
            day.isToday && "bg-today text-primary-foreground rounded-circle",
            isActive && !day.isToday && "bg-accent rounded-circle",
            dimmed && "opacity-50",
          )}
        >
          {day.date.day === 1 ? `${day.date.month}月1日` : day.date.day}
        </span>
      </div>
      <div className="pointer-events-none flex min-w-0 justify-end">
        <LunarLabel date={day.date} fullDate />
      </div>
    </div>
  )
}
