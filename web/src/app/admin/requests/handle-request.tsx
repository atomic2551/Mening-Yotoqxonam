"use client"

import { useState } from "react"
import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"

export function HandleRequest({ id, isNew }: { id: string; isNew: boolean }) {
  const { run, error, setError, pending } = useAction()
  const [note, setNote] = useState("")
  const move = (status: "in_progress" | "done" | "rejected") =>
    status === "rejected" && !note.trim()
      ? setError("Rad etish sababini yozing.")
      : run((db) => db.rpc("handle_request", { p_request_id: id, p_status: status, p_admin_note: note || undefined }))

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Input aria-label="Talabaga javob" placeholder="Talabaga javob (rad etishda majburiy)" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2">
          {isNew && <Button disabled={pending} onClick={() => move("in_progress")}>Ishga olish</Button>}
          <Button variant={isNew ? "outline" : "default"} disabled={pending} onClick={() => move("done")}>Bajarildi</Button>
          <Button variant="outline" disabled={pending} onClick={() => move("rejected")}>Rad etish</Button>
        </div>
      </div>
      <FormError>{error}</FormError>
    </div>
  )
}
