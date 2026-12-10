import type { Temporal } from "@js-temporal/polyfill"
import { memo, useMemo } from "react"

import { getLunarDate } from "@/lib/lunar-date"
import { cn } from "@/lib/utils"

export const LunarLabel = memo(function LunarLabel({
  date,
  fullDate = false,
}: {
  date: Temporal.PlainDate
  fullDate?: boolean
}) {
  const lunar = useMemo(() => getLunarDate(date), [date])
  return (
    <span
      title={`农历${lunar.full}`}
      className={cn(
        "text-[10px] truncate",
        fullDate ? "leading-4 text-muted-foreground" : "leading-none opacity-70",
      )}
    >
      {fullDate ? `农历${lunar.monthDay}` : lunar.short}
    </span>
  )
})
