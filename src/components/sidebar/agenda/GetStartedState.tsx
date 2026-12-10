import { useState } from "react"

import { AddAccountModal } from "@/components/settings/accounts/AddAccountModal"
import { Button } from "@/components/ui/button"

export function GetStartedState() {
  const [showAddAccount, setShowAddAccount] = useState(false)

  return (
    <div className="flex flex-col items-center text-center gap-2 p-6">
      <p className="text-sm text-muted-foreground">连接或创建日历以开始使用。</p>
      <Button size="sm" className="mt-2" onClick={() => setShowAddAccount(true)}>
        连接日历
      </Button>

      {showAddAccount && (
        <AddAccountModal onClose={() => setShowAddAccount(false)} showLocalOnlyOption />
      )}
    </div>
  )
}
