import { Temporal } from "@js-temporal/polyfill"
import { useVirtualizer } from "@tanstack/react-virtual"
import { useCallback, useEffect, useMemo, useRef, useState } from "react"

import { Button } from "@/components/ui/button"
import { HolidayLabel } from "@/components/ui/holiday-label"
import { LunarLabel } from "@/components/ui/lunar-label"
import { MonthBoundary } from "@/components/ui/month-boundary"
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover"

import { useSettings } from "@/contexts/SettingsContext"

import { useMonthGrid } from "@/hooks/cal-events/useMonthGrid"
import { formatWeekday, startOfWeek } from "@/lib/event-time"
import { cn } from "@/lib/utils"

import { ChevronDownIcon } from "@/icons/chevron-down"
import { ChevronUpIcon } from "@/icons/chevron-up"

const ROW_HEIGHT = 44
const MONTH_LABEL_HEIGHT = 28
const BUFFER_MONTHS = 6
const WEEKDAYS = ["一", "二", "三", "四", "五", "六", "日"]

/** 固定年月与星期栏，日期按连续周虚拟滚动，每个日期只渲染一次。 */
export function ScrollingCalendar({
  selected,
  onSelect,
  resetVersion,
  onMonthChange,
  display,
  onDisplayChange,
}: {
  selected: Temporal.PlainDate
  onSelect: (date: Temporal.PlainDate) => void
  resetVersion: number
  onMonthChange: (date: Temporal.PlainDate) => void
  display: { lunar: boolean; holidays: boolean }
  onDisplayChange: (display: { lunar: boolean; holidays: boolean }) => void
}) {
  const { firstDayOfWeek } = useSettings()
  const scrollRef = useRef<HTMLDivElement>(null)
  const [range, setRange] = useState(() => ({
    start: selected.with({ day: 1 }).subtract({ months: BUFFER_MONTHS }),
    end: selected.with({ day: 1 }).add({ months: BUFFER_MONTHS + 1 }),
  }))
  const [jump, setJump] = useState<{ date: Temporal.PlainDate; focus: boolean } | null>(null)
  const [focusedKey, setFocusedKey] = useState(selected.toString())
  const [configOpen, setConfigOpen] = useState(false)
  const weeks = useMonthGrid(range.start, range.end)
  const monthStarts = useMemo(
    () => weeks.map((week) => week.find((day) => day.date.day === 1)),
    [weeks],
  )
  const gridStart = weeks[0][0].date
  const initialWeek =
    gridStart.until(startOfWeek(selected.with({ day: 1 }), firstDayOfWeek)).days / 7
  const getItemKey = useCallback((index: number) => weeks[index][0].dateKey, [weeks])
  const estimateSize = useCallback(
    (index: number) => ROW_HEIGHT + (monthStarts[index] ? MONTH_LABEL_HEIGHT : 0),
    [monthStarts],
  )
  const virtualizer = useVirtualizer({
    count: weeks.length,
    getScrollElement: () => scrollRef.current,
    estimateSize,
    getItemKey,
    initialOffset: weeks
      .slice(0, initialWeek)
      .reduce((height, _, index) => height + estimateSize(index), 0),
    initialRect: { width: 328, height: 300 },
    anchorTo: "end",
    overscan: 2,
  })
  const items = virtualizer.getVirtualItems()
  const visibleIndex = items.find((item) => item.end > (virtualizer.scrollOffset ?? 0))?.index
  // 使用中央周的中间日期；中央落在留白标签时沿用该周，避免标题来回跳月。
  const center = (virtualizer.scrollOffset ?? 0) + (virtualizer.scrollRect?.height ?? 300) / 2
  const centerItem = items.find((item) => item.start <= center && item.end > center)
  const centerDate = centerItem ? weeks[centerItem.index][3].date : selected
  const monthKey = centerDate.with({ day: 1 }).toString()
  const month = Temporal.PlainDate.from(monthKey)
  const weekdays = firstDayOfWeek === "sunday" ? ["日", ...WEEKDAYS.slice(0, 6)] : WEEKDAYS
  const renderedKeys = items.flatMap((item) => weeks[item.index].map((day) => day.dateKey))
  const tabStop = renderedKeys.includes(focusedKey)
    ? focusedKey
    : weeks[visibleIndex ?? initialWeek]?.[0].dateKey

  useEffect(() => onMonthChange(Temporal.PlainDate.from(monthKey)), [monthKey, onMonthChange])

  const resetSeen = useRef("")
  useEffect(() => {
    const token = `${resetVersion}:${firstDayOfWeek}`
    if (resetSeen.current === token) return
    resetSeen.current = token
    setJump({ date: selected.with({ day: 1 }), focus: false })
    setFocusedKey(selected.toString())
  }, [resetVersion, firstDayOfWeek, selected])

  useEffect(() => {
    if (!jump) return
    // 显式跳月把月中周居中，与标题的中央日期规则保持一致，窗口增高也不跳月。
    const target = jump.focus ? jump.date : jump.date.with({ day: 15 })
    const index = Math.floor(gridStart.until(target).days / 7)
    if (index < 0 || index >= weeks.length) {
      const target = jump.date.with({ day: 1 })
      setRange({
        start: target.subtract({ months: BUFFER_MONTHS }),
        end: target.add({ months: BUFFER_MONTHS + 1 }),
      })
      return
    }
    virtualizer.scrollToIndex(index, { align: jump.focus ? "auto" : "center" })
    if (jump.focus) {
      const button = scrollRef.current?.querySelector<HTMLButtonElement>(
        `[data-date-key="${jump.date}"]`,
      )
      if (!button) return
      button.focus()
    }
    setJump(null)
  }, [jump, gridStart, weeks.length, items, virtualizer])

  return (
    <section className="flex min-h-0 flex-1 flex-col" aria-label="迷你日历">
      <header className="flex shrink-0 items-center justify-between gap-1 pb-3">
        <Popover open={configOpen} onOpenChange={setConfigOpen}>
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              className="min-w-0 gap-2 px-1 text-lg"
              aria-label="选择年月与显示配置"
              title="选择年月与显示配置"
            >
              <span className="font-normal text-orange-500">{month.year}年</span>
              <span className="font-semibold">{month.month}月</span>
            </Button>
          </PopoverTrigger>
          <PopoverContent
            align="start"
            className="w-60 space-y-3"
            onEscapeKeyDown={(event) => event.stopPropagation()}
          >
            <form
              key={monthKey}
              className="flex flex-col gap-3"
              onSubmit={(event) => {
                event.preventDefault()
                const data = new FormData(event.currentTarget)
                setJump({
                  date: Temporal.PlainDate.from({
                    year: Number(data.get("year")),
                    month: Number(data.get("month")),
                    day: 1,
                  }),
                  focus: false,
                })
                setConfigOpen(false)
              }}
            >
              <div className="grid grid-cols-2 gap-3">
                <label className="flex min-w-0 flex-1 flex-col gap-1 text-xs">
                  年份
                  <input
                    className="h-9 w-full min-w-0 appearance-none rounded border border-input bg-background px-2 text-sm outline-none focus:ring-2 focus:ring-ring [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
                    name="year"
                    type="number"
                    min="1"
                    max="9999"
                    required
                    defaultValue={month.year}
                  />
                </label>
                <label className="relative flex min-w-0 flex-col gap-1 text-xs">
                  月份
                  <select
                    className="h-9 w-full min-w-0 appearance-none rounded border border-input bg-background pl-2 pr-7 text-sm outline-none focus:ring-2 focus:ring-ring"
                    name="month"
                    defaultValue={month.month}
                  >
                    {Array.from({ length: 12 }, (_, i) => (
                      <option key={i} value={i + 1}>
                        {i + 1}月
                      </option>
                    ))}
                  </select>
                  <ChevronDownIcon className="pointer-events-none absolute bottom-2.5 right-2 size-4" />
                </label>
              </div>
              <Button type="submit" size="sm">
                跳转到此月
              </Button>
            </form>
            <div className="flex flex-col gap-2 border-t border-divider pt-3 text-sm">
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={display.lunar}
                  onChange={(event) => onDisplayChange({ ...display, lunar: event.target.checked })}
                />
                显示农历
              </label>
              <label className="flex items-center gap-2">
                <input
                  type="checkbox"
                  checked={display.holidays}
                  onChange={(event) =>
                    onDisplayChange({ ...display, holidays: event.target.checked })
                  }
                />
                显示节假日与调休
              </label>
            </div>
          </PopoverContent>
        </Popover>
        <div className="flex shrink-0 gap-1">
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="滚动到上个月"
            onClick={() => setJump({ date: month.subtract({ months: 1 }), focus: false })}
          >
            <ChevronUpIcon />
          </Button>
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="滚动到下个月"
            onClick={() => setJump({ date: month.add({ months: 1 }), focus: false })}
          >
            <ChevronDownIcon />
          </Button>
        </div>
      </header>
      <div className="grid shrink-0 grid-cols-7" aria-label="星期">
        {weekdays.map((day) => (
          <div
            key={day}
            className={cn(
              "py-2 text-center text-xs text-muted-foreground",
              (day === "六" || day === "日") && "bg-weekend",
            )}
          >
            {day}
          </div>
        ))}
      </div>
      <div
        ref={scrollRef}
        aria-label="滚动浏览日期"
        className="min-h-0 flex-1 overflow-y-auto overflow-x-hidden"
        style={{ overflowAnchor: "none", scrollbarWidth: "none" }}
        onKeyDown={(event) => {
          const key = (event.target as HTMLElement).closest<HTMLButtonElement>("[data-date-key]")
            ?.dataset.dateKey
          if (!key || event.altKey || event.metaKey || event.ctrlKey) return
          const date = Temporal.PlainDate.from(key)
          const direction = ["ArrowLeft", "ArrowUp", "PageUp"].includes(event.key) ? -1 : 1
          let target: Temporal.PlainDate
          switch (event.key) {
            case "ArrowLeft":
            case "ArrowRight":
              target = date.add(event.shiftKey ? { months: direction } : { days: direction })
              break
            case "ArrowUp":
            case "ArrowDown":
              target = date.add(event.shiftKey ? { years: direction } : { days: direction * 7 })
              break
            case "PageUp":
            case "PageDown":
              target = date.add(event.shiftKey ? { years: direction } : { months: direction })
              break
            case "Home":
              target = startOfWeek(date, firstDayOfWeek)
              break
            case "End":
              target = startOfWeek(date, firstDayOfWeek).add({ days: 6 })
              break
            default:
              return
          }
          event.preventDefault()
          setJump({ date: target, focus: true })
        }}
        onScroll={(event) => {
          const el = event.currentTarget
          if (el.scrollTop < ROW_HEIGHT * 2)
            setRange((range) => ({
              ...range,
              start: range.start.subtract({ months: BUFFER_MONTHS }),
            }))
          if (el.scrollHeight - el.scrollTop - el.clientHeight < ROW_HEIGHT * 2)
            setRange((range) => ({ ...range, end: range.end.add({ months: BUFFER_MONTHS }) }))
        }}
      >
        <div
          role="grid"
          aria-label="日期"
          style={{ height: virtualizer.getTotalSize(), position: "relative" }}
        >
          {items.map((item) => {
            const monthStart = monthStarts[item.index]
            const column = weeks[item.index].findIndex((day) => day.date.day === 1)
            return (
              <div
                key={item.key}
                data-scroll-week={item.key}
                className="absolute left-0 top-0 w-full"
                style={{ height: item.size, transform: `translateY(${item.start}px)` }}
              >
                {monthStart && (
                  <div
                    data-month-label={monthStart.dateKey}
                    className="flex items-end pb-1 text-xs font-semibold text-primary"
                    style={{
                      height: MONTH_LABEL_HEIGHT,
                      paddingLeft: `${(Math.min(column, monthStart.date.month === 1 ? 4 : 6) / 7) * 100}%`,
                    }}
                  >
                    {monthStart.date.month === 1
                      ? `${monthStart.date.year}年1月`
                      : `${monthStart.date.month}月`}
                  </div>
                )}
                <div
                  role="row"
                  className="relative grid grid-cols-7"
                  style={{ height: ROW_HEIGHT }}
                >
                  {weeks[item.index].map((day) => (
                    <div
                      role="gridcell"
                      aria-selected={day.date.equals(selected)}
                      key={day.dateKey}
                      className={cn(
                        "flex items-center justify-center",
                        day.isWeekend && "bg-weekend",
                        day.date.equals(selected) && "bg-accent",
                      )}
                    >
                      <button
                        type="button"
                        data-date-key={day.dateKey}
                        tabIndex={day.dateKey === tabStop ? 0 : -1}
                        aria-label={`${day.isToday ? "今天，" : ""}${day.date.year}年${day.date.month}月${day.date.day}日 ${formatWeekday(day.date, "long")}`}
                        aria-current={day.isToday ? "date" : undefined}
                        className={cn(
                          "relative flex h-10 w-full max-w-10 flex-col items-center justify-center gap-1 rounded-md text-sm outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                          day.isToday && "bg-today text-primary-foreground",
                          day.date.month !== month.month && !day.isToday && "text-muted-foreground",
                        )}
                        onClick={() => onSelect(day.date)}
                        onFocus={() => setFocusedKey(day.dateKey)}
                      >
                        <span>{day.date.day}</span>
                        {display.lunar && <LunarLabel date={day.date} />}
                        {display.holidays && <HolidayLabel dateKey={day.dateKey} compact />}
                      </button>
                    </div>
                  ))}
                  <MonthBoundary weekStart={weeks[item.index][0].date} />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </section>
  )
}
