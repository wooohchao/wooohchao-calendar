import { getVersion } from "@tauri-apps/api/app"
import { open } from "@tauri-apps/plugin-dialog"
import { useEffect, useId, useState } from "react"

import { SettingsContent } from "@/components/settings/SettingsContent"
import { Button } from "@/components/ui/button"
import { Checkbox } from "@/components/ui/checkbox"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

import { useSettings } from "@/contexts/SettingsContext"

import { api, getErrorMessage } from "@/lib/api"
import type { TimeFormat } from "@/lib/event-time"
import type { FirstDayOfWeek } from "@/lib/event-time"
import { isMacOS } from "@/lib/utils"

export function GeneralPage() {
  return (
    <SettingsContent>
      <TimeFormatSection />
      <FirstDayOfWeekSection />
      <WeekNumbersSection />
      <DataDirectorySection />
      <AutoSyncSection />
      <StartupSection />
      <hr />
      <AboutSection />
    </SettingsContent>
  )
}

const TimeFormatSection = () => {
  const { timeFormat, setTimeFormat } = useSettings()

  return (
    <div className="flex flex-col gap-2 w-[150px]">
      <label className="text-sm">时间格式</label>
      <Select value={timeFormat} onValueChange={(v) => setTimeFormat(v as TimeFormat)}>
        <SelectTrigger className="w-full" ghost={false}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="24h">24h</SelectItem>
          <SelectItem value="12h">12h</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

const FirstDayOfWeekSection = () => {
  const { firstDayOfWeek, setFirstDayOfWeek } = useSettings()

  return (
    <div className="flex flex-col gap-2 w-[150px]">
      <label className="text-sm">每周起始日</label>
      <Select value={firstDayOfWeek} onValueChange={(v) => setFirstDayOfWeek(v as FirstDayOfWeek)}>
        <SelectTrigger className="w-full" ghost={false}>
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value="monday">星期一</SelectItem>
          <SelectItem value="sunday">星期日</SelectItem>
        </SelectContent>
      </Select>
    </div>
  )
}

const WeekNumbersSection = () => {
  const { showWeekNumbers, setShowWeekNumbers } = useSettings()
  const id = useId()

  return (
    <div className="flex items-center gap-2">
      <Checkbox
        id={id}
        checked={showWeekNumbers}
        onCheckedChange={(checked) => void setShowWeekNumbers(checked === true)}
      />
      <Label htmlFor={id} className="text-sm">
        显示周数
      </Label>
    </div>
  )
}

const AutoSyncSection = () => {
  const { autoSyncEnabled, setAutoSyncEnabled } = useSettings()
  const id = useId()

  return (
    <div className="flex flex-col gap-1 w-[400px]">
      <div className="flex items-center gap-2">
        <Checkbox
          id={id}
          checked={autoSyncEnabled}
          onCheckedChange={(checked) => void setAutoSyncEnabled(checked === true)}
        />
        <Label htmlFor={id} className="text-sm">
          自动同步
        </Label>
      </div>
      <p className="text-xs text-muted-foreground pl-7">关闭后可手动同步更改。</p>
    </div>
  )
}

const DataDirectorySection = () => {
  const { calendarDir, setCalendarDir } = useSettings()

  const onChange = async () => {
    const selected = await open({ directory: true, multiple: false })
    if (typeof selected !== "string") return
    await setCalendarDir(selected)
  }

  return (
    <div className="flex flex-col gap-2 w-[400px]">
      <label className="text-sm">数据目录</label>
      <div className="flex gap-2">
        <Input value={calendarDir} readOnly ghost={false} className="flex-1" />
        <Button variant="secondary" onClick={onChange}>
          更改
        </Button>
      </div>
    </div>
  )
}

const AboutSection = () => {
  const [version, setVersion] = useState<string | null>(null)

  useEffect(() => {
    void getVersion().then(setVersion)
  }, [])

  return (
    <div className="flex flex-col gap-2 w-[400px]">
      <label className="text-sm">关于</label>
      <p className="text-xs text-muted-foreground">calendar{version ? ` v${version}` : ""}</p>
    </div>
  )
}

const StartupSection = () => {
  const id = useId()
  const [enabled, setEnabled] = useState<boolean | null>(null)
  const [pending, setPending] = useState(false)
  const [error, setError] = useState("")

  useEffect(() => {
    void api.autostart
      .isEnabled()
      .then(setEnabled)
      .catch((error: unknown) => {
        setError(getErrorMessage(error, "无法读取自启动状态"))
      })
  }, [])

  const changeStartup = async (checked: boolean) => {
    setPending(true)
    setError("")
    try {
      if (checked) await api.autostart.enable()
      else await api.autostart.disable()
      setEnabled(checked)
    } catch (error) {
      setError(getErrorMessage(error, "无法更改自启动设置"))
    } finally {
      setPending(false)
    }
  }

  return (
    <div className="flex w-[400px] flex-col gap-1">
      <div className="flex items-center gap-2">
        <Checkbox
          id={id}
          checked={enabled === true}
          disabled={enabled === null || pending}
          onCheckedChange={(checked) => void changeStartup(checked === true)}
        />
        <Label htmlFor={id} className="text-sm">
          开机自启动
        </Label>
      </div>
      <p className="pl-7 text-xs text-muted-foreground">
        {isMacOS ? "登录电脑后静默运行，仅显示菜单栏图标。" : "登录电脑后自动打开 calendar。"}
      </p>
      {error && (
        <p role="alert" className="pl-7 text-xs text-destructive">
          {error}
        </p>
      )}
    </div>
  )
}
