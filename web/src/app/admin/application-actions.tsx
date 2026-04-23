"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"

const STATUS_MAP: Record<
  string,
  { label: string; variant: "success" | "destructive" | "secondary" | "default" }
> = {
  pending: { label: "Kutilmoqda", variant: "secondary" },
  approved: { label: "Tasdiqlangan", variant: "success" },
  rejected: { label: "Rad etilgan", variant: "destructive" },
  cancelled: { label: "Bekor qilingan", variant: "secondary" },
}

export function ApplicationActions({
  applicationId,
  status,
}: {
  applicationId: string
  status: string
}) {
  const router = useRouter()
  const [pending, startTransition] = useTransition()
  const [currentStatus, setCurrentStatus] = useState(status)

  async function updateStatus(next: "approved" | "rejected") {
    const supabase = createClient()
    const { error } = await supabase
      .from("applications")
      .update({ status: next })
      .eq("id", applicationId)
    if (!error) {
      setCurrentStatus(next)
      startTransition(() => router.refresh())
    }
  }

  if (currentStatus !== "pending") {
    const s = STATUS_MAP[currentStatus] ?? {
      label: currentStatus,
      variant: "secondary" as const,
    }
    return <Badge variant={s.variant}>{s.label}</Badge>
  }

  return (
    <div className="flex items-center gap-2 shrink-0">
      <Button
        size="sm"
        variant="outline"
        disabled={pending}
        onClick={() => updateStatus("rejected")}
      >
        Rad etish
      </Button>
      <Button
        size="sm"
        disabled={pending}
        onClick={() => updateStatus("approved")}
      >
        Tasdiqlash
      </Button>
    </div>
  )
}
