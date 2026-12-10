import { useState } from "react"

import { Button } from "@/components/ui/button"
import {
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  Modal,
} from "@/components/ui/dialog"

import { api, getErrorMessage, type PluginInspection } from "@/lib/api"

export function PluginReview({
  plugin,
  updating,
  onClose,
  onInstalled,
  onInstallingChange,
}: {
  plugin: PluginInspection
  updating: boolean
  onClose: () => void
  onInstalled: () => void
  onInstallingChange: (installing: boolean) => void
}) {
  const [installing, setInstalling] = useState(false)
  const [error, setError] = useState<string | null>(null)

  async function install() {
    setInstalling(true)
    onInstallingChange(true)
    setError(null)
    try {
      await api.plugins.install(plugin.repo)
      onInstalled()
    } catch (error) {
      setError(getErrorMessage(error, "安装插件失败"))
      setInstalling(false)
      onInstallingChange(false)
    }
  }

  return (
    <Modal
      onClose={() => {
        if (!installing) onClose()
      }}
    >
      <DialogHeader>
        <DialogTitle className="break-words pr-4">
          {updating ? "更新" : "安装"} {plugin.name}
        </DialogTitle>
        <DialogDescription className="break-words max-h-24 overflow-auto">
          {plugin.description}
        </DialogDescription>
      </DialogHeader>
      <div className="flex flex-col gap-4 text-sm min-w-0 max-h-[50vh] overflow-auto">
        <dl className="grid grid-cols-[auto_1fr] gap-x-4 gap-y-2">
          <dt className="text-muted-foreground">代码仓库</dt>
          <dd className="break-all">{plugin.repo}</dd>
          <dt className="text-muted-foreground">版本</dt>
          <dd>{plugin.version}</dd>
          <dt className="text-muted-foreground">兼容性</dt>
          <dd>
            {plugin.compatible ? "兼容" : "不兼容"} · 需要 renCal {plugin.min_rencal_version}{" "}
            或更高版本
          </dd>
        </dl>
        <div className="flex flex-col gap-1">
          <span className="text-muted-foreground">主题</span>
          <ul className="flex flex-col gap-1">
            {plugin.themes.map((theme) => (
              <li key={theme.id} className="break-words">
                {theme.name} · {theme.appearance}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-muted-foreground">
          列表包含未经审核的社区插件。安装后可在“设置 → 主题”中选择；当前主题不会自动更改。
        </p>
        {error && (
          <p role="alert" className="text-destructive">
            {error}
          </p>
        )}
      </div>
      <DialogFooter>
        <Button variant="ghost" disabled={installing} onClick={onClose}>
          取消
        </Button>
        <Button disabled={installing || !plugin.compatible} onClick={() => void install()}>
          {installing ? "安装中…" : updating ? "更新" : "安装"}
        </Button>
      </DialogFooter>
    </Modal>
  )
}
