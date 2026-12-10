import { LogicalSize } from "@tauri-apps/api/dpi"
import { getCurrentWindow } from "@tauri-apps/api/window"
import { useEffect, useMemo, useRef, useState } from "react"
import { z } from "zod"

import { ScrollingCalendar } from "@/components/sidebar/minical/ScrollingCalendar"
import { Button } from "@/components/ui/button"
import { HolidayLabel } from "@/components/ui/holiday-label"

import { useLocalStorage } from "@/hooks/useLocalStorage"
import { useTheme } from "@/hooks/useTheme"
import { useToday } from "@/hooks/useToday"
import { api, getErrorMessage } from "@/lib/api"
import { hasChinaHolidayYear } from "@/lib/china-holidays"
import { formatLongDate, today } from "@/lib/event-time"
import { getLunarDate } from "@/lib/lunar-date"

import { ResizeIcon } from "@/icons/resize"

const displaySchema = z.object({ lunar: z.boolean(), holidays: z.boolean() })

export function TrayWindow() {
  useTheme()
  const [display, setDisplay] = useLocalStorage("tray-calendar-display", displaySchema, {
    lunar: true,
    holidays: true,
  })
  const currentDay = useToday()
  const [selected, setSelected] = useState(currentDay)
  const [month, setMonth] = useState(currentDay)
  const [error, setError] = useState("")
  const [resetVersion, setResetVersion] = useState(0)
  const resize = useRef<{ x: number; y: number; width: number; height: number } | null>(null)
  const setSize = (width: number, height: number) => {
    void getCurrentWindow()
      .setSize(new LogicalSize(Math.max(300, width), Math.max(400, height)))
      .catch((error) => setError(getErrorMessage(error, "无法调整窗口大小")))
  }
  const lunar = useMemo(() => getLunarDate(selected), [selected])

  useEffect(() => {
    const unlisten = getCurrentWindow().onFocusChanged(({ payload: focused }) => {
      if (focused) {
        setSelected(today())
        setMonth(today())
        setResetVersion((value) => value + 1)
      }
    })
    return () => {
      void unlisten.then((fn) => fn())
    }
  }, [])

  const openMain = async () => {
    try {
      await api.windows.openMain()
      setError("")
    } catch (error) {
      setError(getErrorMessage(error, "无法打开主日历"))
    }
  }

  return (
    <main
      className="flex h-screen flex-col gap-3 bg-background p-4 select-none"
      onKeyDown={(event) => {
        if (event.key === "Escape") void getCurrentWindow().hide()
      }}
    >
      <ScrollingCalendar
        selected={selected}
        onSelect={setSelected}
        resetVersion={resetVersion}
        onMonthChange={setMonth}
        display={display}
        onDisplayChange={setDisplay}
      />
      <section
        className="flex max-h-32 shrink-0 flex-col gap-1.5 overflow-y-auto border-t border-divider pt-2 text-sm"
        aria-label="所选日期"
        aria-live="polite"
      >
        <p>{formatLongDate(selected)}</p>
        {display.lunar && <p className="text-xs text-muted-foreground">农历{lunar.full}</p>}
        {display.holidays && <HolidayLabel dateKey={selected.toString()} />}
        {display.holidays && !hasChinaHolidayYear(month.year) && (
          <p className="text-xs text-muted-foreground">{month.year} 年节假日数据尚未收录</p>
        )}
        {error && (
          <p role="alert" className="text-xs text-destructive">
            {error}
          </p>
        )}
      </section>
      <div className="flex shrink-0 gap-2">
        <Button
          variant="secondary"
          onClick={() => {
            setSelected(currentDay)
            setMonth(currentDay)
            setResetVersion((value) => value + 1)
          }}
        >
          今天
        </Button>
        <Button className="flex-1" onClick={() => void openMain()}>
          打开主日历
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="cursor-se-resize text-muted-foreground"
          aria-label="调整迷你日历大小"
          title="拖动调整大小，或聚焦后使用方向键"
          onPointerDown={(event) => {
            if (event.button !== 0) return
            event.preventDefault()
            resize.current = {
              x: event.screenX,
              y: event.screenY,
              width: window.innerWidth,
              height: window.innerHeight,
            }
            event.currentTarget.setPointerCapture(event.pointerId)
          }}
          onPointerMove={(event) => {
            const start = resize.current
            if (start)
              setSize(start.width + event.screenX - start.x, start.height + event.screenY - start.y)
          }}
          onPointerUp={(event) => {
            resize.current = null
            event.currentTarget.releasePointerCapture(event.pointerId)
          }}
          onLostPointerCapture={() => {
            resize.current = null
          }}
          onKeyDown={(event) => {
            if (!["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return
            event.preventDefault()
            setSize(
              window.innerWidth +
                (event.key === "ArrowLeft" ? -20 : event.key === "ArrowRight" ? 20 : 0),
              window.innerHeight +
                (event.key === "ArrowUp" ? -20 : event.key === "ArrowDown" ? 20 : 0),
            )
          }}
        >
          <ResizeIcon className="size-4" />
        </Button>
      </div>
    </main>
  )
}
