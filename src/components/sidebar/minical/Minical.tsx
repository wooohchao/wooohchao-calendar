import { useCallback } from "react"

import { Button } from "@/components/ui/button"

import { useCalendarNavigation } from "@/contexts/CalendarStateContext"

import { hasChinaHolidayYear } from "@/lib/china-holidays"
import { jsDateToPlainDate, plainDateToJsDate } from "@/lib/event-time/js-date"

import { ChevronDownIcon } from "@/icons/chevron-down"
import { ChevronUpIcon } from "@/icons/chevron-up"

import { Calendar, EventDotsProvider } from "./Calendar"
import { useEventDotsByDate } from "./useEventDotsByDate"

const HiddenComponent = () => <></>

export function Minical() {
  const { activeDate, navigateToDate } = useCalendarNavigation()
  const eventDotsByDate = useEventDotsByDate()

  const handleDateSelect = useCallback(
    (date: Date) => {
      navigateToDate(jsDateToPlainDate(date))
      // Remove focus from the day button so global shortcuts (arrows, etc.) work
      if (document.activeElement instanceof HTMLElement) {
        document.activeElement.blur()
      }
    },
    [navigateToDate],
  )

  return (
    <div data-slot="minical" className="pt-4 select-none">
      <div className="flex items-center justify-between px-4 pb-4 h-12">
        <CurrentMonth />
        <ArrowKeys />
      </div>

      <EventDotsProvider value={eventDotsByDate}>
        <Calendar
          mode="single"
          selected={plainDateToJsDate(activeDate)}
          onSelect={handleDateSelect}
          month={plainDateToJsDate(activeDate)}
          onMonthChange={handleDateSelect}
          className="bg-transparent p-0"
          required
          components={{
            MonthCaption: HiddenComponent,
            Nav: HiddenComponent,
          }}
        />
      </EventDotsProvider>
      {!hasChinaHolidayYear(activeDate.year) && (
        <p className="px-4 pt-2 text-xs text-muted-foreground">
          {activeDate.year} 年节假日数据尚未收录
        </p>
      )}
    </div>
  )
}

const CurrentMonth = () => {
  const { activeDate } = useCalendarNavigation()

  return (
    <h2 className="text-2xl font-bold heading">
      <span className="text-highlight font-normal">{activeDate.year}年</span>
      {activeDate.month}月
    </h2>
  )
}

const ArrowKeys = () => {
  const { activeDate, navigateToDate } = useCalendarNavigation()

  return (
    <div className="flex items-center gap-1">
      <Button
        variant="ghost"
        size="icon-sm"
        round
        tabIndex={-1}
        aria-label="上个月"
        onClick={() => navigateToDate(activeDate.subtract({ months: 1 }))}
      >
        <ChevronUpIcon className="size-4" />
      </Button>
      <Button
        variant="ghost"
        size="icon-sm"
        round
        tabIndex={-1}
        aria-label="下个月"
        onClick={() => navigateToDate(activeDate.add({ months: 1 }))}
      >
        <ChevronDownIcon className="size-4" />
      </Button>
    </div>
  )
}
