"use client"

import { useState } from "react"
import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"
import type { Tables } from "@/lib/database.types"
import { parseRoomNumbers } from "@/lib/validate"

const optionalNumber = (v: FormDataEntryValue | null) => (String(v ?? "").trim() === "" ? null : Number(v))

export function RoomsEditor({ dormitoryId, rooms }: { dormitoryId: string; rooms: Tables<"rooms">[] }) {
  const { run, error, setError, pending } = useAction()

  function addRooms(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const element = e.currentTarget
    const form = new FormData(element)
    const numbers = parseRoomNumbers(String(form.get("numbers")))
    if (!numbers) return setError("Xona raqamlarini 101-120 yoki 101, 102 ko'rinishida yozing (bir martada 200 tagacha).")
    run(
      (db) => db.from("rooms").insert(numbers.map((room_number) => ({
        dormitory_id: dormitoryId, room_number, capacity: Number(form.get("capacity")), price: optionalNumber(form.get("price")),
      }))),
      () => element.reset(),
    )
  }

  return (
    <div>
      <form onSubmit={addRooms} className="flex flex-col gap-3 border-b border-border p-5">
        <div className="grid gap-2 sm:grid-cols-[2fr_1fr_1fr_auto]">
          <Input name="numbers" aria-label="Xona raqamlari" placeholder="Raqamlar: 101-120 yoki 101, 102" required />
          <Input name="capacity" aria-label="Sig'im" type="number" min={1} max={50} placeholder="Sig'im" required />
          <Input name="price" aria-label="Oylik narx" type="number" min={0} step={1} placeholder="Narx, so'm/oy" />
          <Button type="submit" disabled={pending}>Qo&apos;shish</Button>
        </div>
        <FormError>{error}</FormError>
      </form>
      {rooms.length > 0 && (
        <>
          <p className="px-5 pt-4 text-xs text-muted-foreground">
            &quot;Hisobsiz&quot;: xonada yashaydigan, lekin tizimda ro&apos;yxatdan o&apos;tmagan odamlar soni.
          </p>
          <ul className="divide-y divide-border">{rooms.map((r) => <RoomRow key={`${r.id}-${r.capacity}-${r.offline_occupied}-${r.price}`} room={r} />)}</ul>
        </>
      )}
    </div>
  )
}

function RoomRow({ room }: { room: Tables<"rooms"> }) {
  const { run, error, pending } = useAction()
  const [changed, setChanged] = useState(false)
  return (
    <li className="px-5 py-3">
      <form className="flex flex-wrap items-end gap-3 text-sm" onChange={() => setChanged(true)}
        onSubmit={(e) => {
          e.preventDefault()
          const form = new FormData(e.currentTarget)
          run((db) => db.from("rooms").update({
            capacity: Number(form.get("capacity")), offline_occupied: Number(form.get("offline")), price: optionalNumber(form.get("price")),
          }).eq("id", room.id), () => setChanged(false))
        }}>
        <span className="w-24 pb-2">
          <span className="block font-medium">{room.room_number}-xona</span>
          <span className="text-muted-foreground">{room.occupied}/{room.capacity} band</span>
        </span>
        <label className="w-20 text-xs text-muted-foreground">Sig&apos;im
          <Input name="capacity" type="number" min={1} max={50} defaultValue={room.capacity} required />
        </label>
        <label className="w-20 text-xs text-muted-foreground">Hisobsiz
          <Input name="offline" type="number" min={0} max={50} defaultValue={room.offline_occupied} required />
        </label>
        <label className="w-32 text-xs text-muted-foreground">Narx, so&apos;m
          <Input name="price" type="number" min={0} step={1} defaultValue={room.price ?? ""} />
        </label>
        <Button type="submit" size="sm" disabled={pending || !changed}>Saqlash</Button>
        <Button type="button" size="sm" variant="ghost" disabled={pending}
          onClick={() => confirm(`${room.room_number}-xona o'chirilsinmi?`) && run((db) => db.from("rooms").delete().eq("id", room.id))}>
          O&apos;chirish
        </Button>
      </form>
      <FormError>{error}</FormError>
    </li>
  )
}
