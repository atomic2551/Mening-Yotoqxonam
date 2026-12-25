"use client"

import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/components/use-action"
import { formatSum } from "@/lib/utils"

type Room = { id: string; room_number: string; capacity: number; occupied: number; price: number | null }

export function ApplyForm({ dormitoryId, rooms }: { dormitoryId: string; rooms: Room[] }) {
  const { run, error, pending } = useAction()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    run(
      (db) =>
        db.rpc("submit_application", {
          p_dormitory_id: dormitoryId,
          p_room_id: String(form.get("room")) || undefined,
          p_note: String(form.get("note")) || undefined,
        }),
      () => "/dashboard",
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-5">
      <Field id="room" label="Xona (ixtiyoriy)" hint="Bu istak, xonani admin yakuniy tanlaydi.">
        <Select id="room" name="room" defaultValue="">
          <option value="">Admin tanlasin</option>
          {rooms.map((r) => (
            <option key={r.id} value={r.id}>
              {r.room_number}-xona, {r.capacity} kishilik, {r.capacity - r.occupied} joy bo&apos;sh
              {r.price != null ? `, ${formatSum(r.price)} so'm` : ""}
            </option>
          ))}
        </Select>
      </Field>
      {rooms.length === 0 && <p className="text-sm text-muted-foreground">Hozir bo&apos;sh xona yo&apos;q. Arizangiz joy bo&apos;shaguncha navbatda turadi.</p>}
      <Field id="note" label="Izoh (ixtiyoriy)">
        <Textarea id="note" name="note" maxLength={1000} rows={4} />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" disabled={pending}>{pending ? "Yuborilmoqda..." : "Ariza yuborish"}</Button>
    </form>
  )
}
