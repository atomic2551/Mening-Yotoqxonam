"use client"

import { useMemo, useState } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"

type Dorm = { id: string; name: string; university: string }
type Room = {
  id: string
  dormitory_id: string
  room_number: string
  capacity: number
  occupied: number
  price: number | null
}

export function ApplyForm({
  userId,
  initialDormitoryId,
  dormitories,
  rooms,
}: {
  userId: string
  initialDormitoryId: string
  dormitories: Dorm[]
  rooms: Room[]
}) {
  const router = useRouter()
  const [dormitoryId, setDormitoryId] = useState(initialDormitoryId)
  const [roomId, setRoomId] = useState("")
  const [note, setNote] = useState("")
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const filteredRooms = useMemo(
    () =>
      rooms.filter(
        (r) => r.dormitory_id === dormitoryId && r.occupied < r.capacity,
      ),
    [rooms, dormitoryId],
  )

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault()
    if (!dormitoryId) {
      setError("Yotoqxonani tanlang")
      return
    }
    setSubmitting(true)
    setError(null)
    const supabase = createClient()
    const { error } = await supabase.from("applications").insert({
      user_id: userId,
      dormitory_id: dormitoryId,
      room_id: roomId || null,
      note: note || null,
      status: "pending",
    })
    setSubmitting(false)
    if (error) {
      setError(error.message)
      return
    }
    router.push("/dashboard")
    router.refresh()
  }

  return (
    <form
      onSubmit={onSubmit}
      className="flex flex-col gap-6 rounded-xl border border-border bg-card p-6"
    >
      <div className="flex flex-col gap-2">
        <Label htmlFor="dormitory">Yotoqxona</Label>
        <select
          id="dormitory"
          required
          value={dormitoryId}
          onChange={(e) => {
            setDormitoryId(e.target.value)
            setRoomId("")
          }}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <option value="">-- Tanlang --</option>
          {dormitories.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name} &mdash; {d.university}
            </option>
          ))}
        </select>
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="room">Xona (ixtiyoriy)</Label>
        <select
          id="room"
          value={roomId}
          onChange={(e) => setRoomId(e.target.value)}
          disabled={!dormitoryId}
          className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary disabled:opacity-50"
        >
          <option value="">Admin tomonidan tayinlansin</option>
          {filteredRooms.map((r) => (
            <option key={r.id} value={r.id}>
              Xona #{r.room_number} &mdash; {r.capacity} kishilik (
              {r.capacity - r.occupied} bo&apos;sh)
              {r.price ? ` · ${Number(r.price).toLocaleString("uz-UZ")} so'm` : ""}
            </option>
          ))}
        </select>
        {dormitoryId && filteredRooms.length === 0 && (
          <p className="text-xs text-muted-foreground">
            Bu yotoqxonada bo&apos;sh xonalar yo&apos;q. Admin boshqa xona
            taklif qilishi mumkin.
          </p>
        )}
      </div>

      <div className="flex flex-col gap-2">
        <Label htmlFor="note">Izoh (ixtiyoriy)</Label>
        <Textarea
          id="note"
          value={note}
          onChange={(e) => setNote(e.target.value)}
          placeholder="Qo'shimcha ma'lumotlar, maxsus so'rovlar..."
          rows={4}
        />
      </div>

      {error && (
        <p className="text-sm text-destructive" role="alert">
          {error}
        </p>
      )}

      <div className="flex gap-3">
        <Button type="submit" disabled={submitting}>
          {submitting ? "Yuborilmoqda..." : "Ariza yuborish"}
        </Button>
      </div>
    </form>
  )
}
