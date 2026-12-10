import { FormEvent, useEffect, useMemo, useState } from "react"

import { SettingsContent } from "@/components/settings/SettingsContent"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Input } from "@/components/ui/input"

import { useCalendars } from "@/contexts/CalendarStateContext"
import { useSettings } from "@/contexts/SettingsContext"

import { cn } from "@/lib/utils"

import { MoreHorizIcon } from "@/icons/more-horiz"
import { PlusIcon } from "@/icons/plus"

const DEFAULT_GROUP = "default"

export function GroupsColumn({
  groups,
  selectedGroup,
  onSelect,
}: {
  groups: string[]
  selectedGroup: string
  onSelect: (group: string) => void
}) {
  const { calendars } = useCalendars()
  const { groups: calendarGroups, setGroups } = useSettings()
  const [modalState, setModalState] = useState<
    { mode: "create" } | { mode: "edit"; group: string } | null
  >(null)

  const createGroup = async (name: string) => {
    const calendarSlugs = calendars.map((calendar) => calendar.slug)
    await setGroups({ ...calendarGroups, [name]: calendarSlugs })
    onSelect(name)
  }

  const renameGroup = async (oldName: string, newName: string) => {
    const nextGroups = { ...calendarGroups }
    const groupCalendars = nextGroups[oldName] ?? calendars.map((calendar) => calendar.slug)
    delete nextGroups[oldName]
    nextGroups[newName] = groupCalendars
    await setGroups(nextGroups)
    if (selectedGroup === oldName) onSelect(newName)
  }

  const deleteGroup = async (group: string) => {
    const nextGroups = { ...calendarGroups }
    delete nextGroups[group]
    await setGroups(nextGroups)
    if (selectedGroup === group) onSelect(DEFAULT_GROUP)
  }

  return (
    <SettingsContent className="w-[220px] shrink-0 border-r border-r-divider gap-2 grow-0">
      <div className="flex h-7 shrink-0 justify-between items-center w-full">
        <span className="text-sm text-muted-foreground px-2 heading">分组</span>

        <Button size="icon-sm" variant="ghost" onClick={() => setModalState({ mode: "create" })}>
          <PlusIcon className="size-4" />
        </Button>
      </div>

      <div className="flex flex-col gap-2">
        {groups.map((group) => {
          const isDefault = group === DEFAULT_GROUP

          return (
            <div
              key={group}
              role="button"
              tabIndex={0}
              onClick={() => onSelect(group)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") onSelect(group)
              }}
              className={cn(
                "text-sm flex items-center justify-between gap-2 rounded-md text-muted-foreground px-2 py-2 group text-left",
                {
                  "bg-secondary text-accent-foreground": selectedGroup === group,
                },
              )}
            >
              <span className="overflow-hidden text-ellipsis">{formatGroupName(group)}</span>
              {!isDefault && (
                <MoreMenu
                  onEdit={() => setModalState({ mode: "edit", group })}
                  onDelete={() => void deleteGroup(group)}
                />
              )}
            </div>
          )
        })}
      </div>

      {modalState && (
        <GroupModal
          groups={groups}
          initialName={modalState.mode === "edit" ? modalState.group : ""}
          title={modalState.mode === "edit" ? "编辑分组" : "新建分组"}
          onClose={() => setModalState(null)}
          onSubmit={(name) =>
            modalState.mode === "edit" ? renameGroup(modalState.group, name) : createGroup(name)
          }
        />
      )}
    </SettingsContent>
  )
}

function GroupModal({
  groups,
  initialName,
  title,
  onClose,
  onSubmit,
}: {
  groups: string[]
  initialName: string
  title: string
  onClose: () => void
  onSubmit: (name: string) => Promise<void>
}) {
  const [name, setName] = useState(initialName)
  const [isSaving, setIsSaving] = useState(false)
  const normalizedInitialName = initialName.trim().toLowerCase()
  const trimmedName = name.trim()
  const normalizedName = trimmedName.toLowerCase()
  const existingNames = useMemo(
    () =>
      groups.map((group) => group.toLowerCase()).filter((group) => group !== normalizedInitialName),
    [groups, normalizedInitialName],
  )
  const error = getGroupNameError(trimmedName, normalizedName, existingNames)

  useEffect(() => {
    setName(initialName)
  }, [initialName])

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (error || isSaving) return

    setIsSaving(true)
    try {
      await onSubmit(trimmedName)
      onClose()
    } finally {
      setIsSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(isOpen) => !isOpen && onClose()}>
      <DialogContent className="sm:max-w-[425px]">
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <DialogHeader>
            <DialogTitle>{title}</DialogTitle>
            <DialogDescription>为此日历分组选择一个不重复的名称。</DialogDescription>
          </DialogHeader>

          <div className="flex flex-col gap-2">
            <Input
              autoFocus
              value={name}
              onChange={(event) => setName(event.target.value)}
              placeholder="分组名称"
              aria-invalid={!!error}
            />
            {error && <p className="text-sm text-destructive">{error}</p>}
          </div>

          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose} disabled={isSaving}>
              取消
            </Button>
            <Button type="submit" disabled={!!error || isSaving}>
              保存
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

function getGroupNameError(name: string, normalizedName: string, existingNames: string[]) {
  if (!name) return "请输入分组名称。"
  if (normalizedName === DEFAULT_GROUP) return "default 是保留名称。"
  if (existingNames.includes(normalizedName)) return "已存在同名分组。"
  return null
}

function formatGroupName(group: string) {
  if (group === DEFAULT_GROUP) return "默认"
  return group
}

const MoreMenu = ({ onEdit, onDelete }: { onEdit: () => void; onDelete: () => void }) => {
  return (
    <DropdownMenu modal={false}>
      <DropdownMenuTrigger asChild>
        <Button
          variant="ghost"
          size="icon-xs"
          className="invisible group-hover:visible"
          onClick={(event) => event.stopPropagation()}
        >
          <MoreHorizIcon className="size-4" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        <DropdownMenuItem onClick={onEdit}>编辑</DropdownMenuItem>
        <DropdownMenuItem variant="destructive" onClick={onDelete}>
          删除
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
