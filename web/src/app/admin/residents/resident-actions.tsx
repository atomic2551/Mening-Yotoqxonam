"use client"

import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { useAction } from "@/components/use-action"

export function ResidentActions({ id, name, rooms }: { id: string; name: string; rooms: { id: string; room_number: string }[] }) {
  const { run, error, pending } = useAction()
  return (
    <div className="flex flex-col gap-2">
      <div className="flex gap-2">
        <Select aria-label={`${name}: boshqa xonaga ko'chirish`} className="w-44" value="" disabled={pending || rooms.length === 0}
          onChange={(e) => {
            const room = rooms.find((r) => r.id === e.target.value)
            if (room && confirm(`${name} ${room.room_number}-xonaga ko'chirilsinmi?`)) {
              run((db) => db.rpc("transfer_resident", { p_residency_id: id, p_room_id: room.id }))
            }
          }}>
          <option value="">Ko&apos;chirish...</option>
          {rooms.map((r) => <option key={r.id} value={r.id}>{r.room_number}-xona</option>)}
        </Select>
        <Button variant="outline" disabled={pending}
          onClick={() => confirm(`${name} yotoqxonadan chiqarilsinmi? Joy darhol bo'shaydi.`) && run((db) => db.rpc("move_out", { p_residency_id: id }))}>
          Chiqarish
        </Button>
      </div>
      <FormError>{error}</FormError>
    </div>
  )
}
