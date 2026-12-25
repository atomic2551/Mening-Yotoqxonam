"use client"

import { useState } from "react"
import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useAction } from "@/components/use-action"

type Room = { id: string; room_number: string; capacity: number; occupied: number }

export function DecideApplication({ id, rooms, preferredRoomId }: { id: string; rooms: Room[]; preferredRoomId: string | null }) {
  const { run, error, setError, pending } = useAction()
  const [roomId, setRoomId] = useState(rooms.some((r) => r.id === preferredRoomId) ? preferredRoomId! : "")
  const [note, setNote] = useState("")

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <Select aria-label="Xona" className="sm:w-56" value={roomId} onChange={(e) => setRoomId(e.target.value)} disabled={rooms.length === 0}>
          <option value="">{rooms.length ? "Xonani tanlang" : "Bo'sh xona yo'q"}</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.room_number}-xona ({r.capacity - r.occupied} bo&apos;sh)</option>)}
        </Select>
        <Input aria-label="Talabaga javob" placeholder="Talabaga javob (rad etishda majburiy)" maxLength={500} value={note} onChange={(e) => setNote(e.target.value)} />
        <div className="flex gap-2">
          <Button disabled={pending || !roomId}
            onClick={() => run((db) => db.rpc("approve_application", { p_application_id: id, p_room_id: roomId, p_admin_note: note || undefined }))}>
            Tasdiqlash
          </Button>
          <Button variant="outline" disabled={pending}
            onClick={() => note.trim()
              ? run((db) => db.rpc("reject_application", { p_application_id: id, p_admin_note: note }))
              : setError("Rad etish sababini yozing.")}>
            Rad etish
          </Button>
        </div>
      </div>
      <FormError>{error}</FormError>
    </div>
  )
}
