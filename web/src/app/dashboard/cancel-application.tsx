"use client"

import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { useAction } from "@/components/use-action"

export function CancelApplication({ id }: { id: string }) {
  const { run, error, pending } = useAction()
  return (
    <div>
      <Button
        size="sm" variant="outline" disabled={pending}
        onClick={() => confirm("Arizani bekor qilasizmi?") && run((db) => db.rpc("cancel_application", { p_application_id: id }))}
      >
        Bekor qilish
      </Button>
      <FormError>{error}</FormError>
    </div>
  )
}
