import { getChinaHoliday } from "@/lib/china-holidays"
import { cn } from "@/lib/utils"

export function HolidayLabel({
  dateKey,
  compact = false,
  brief = false,
}: {
  dateKey: string
  compact?: boolean
  brief?: boolean
}) {
  const holiday = getChinaHoliday(dateKey)
  if (!holiday) return null

  const label = `${holiday.name} · ${holiday.isOffDay ? "放假" : "补班"}`
  const status = holiday.isOffDay ? "休" : "班"
  const shortLabel = `${holiday.name.replace(/(.{2,})节$/, "$1")}·${status}`
  return (
    <span
      title={label}
      aria-label={label}
      className={cn(
        "text-[10px] leading-none",
        holiday.isOffDay ? "text-red-500" : "text-blue-500",
        compact ? "absolute right-0 top-0" : "truncate min-w-0",
      )}
    >
      {compact ? status : brief ? shortLabel : label}
    </span>
  )
}
