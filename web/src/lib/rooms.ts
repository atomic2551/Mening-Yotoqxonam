import { fetchAll, getSession } from "@/lib/auth"

/** Yotoqxonalarning barcha xonalari, odam kutgan tartibda (9-xona 10-xonadan oldin). */
export async function fetchRooms(dormitoryIds: string[]) {
  if (dormitoryIds.length === 0) return []
  const { supabase } = await getSession()
  const rooms = await fetchAll((from, to) =>
    supabase.from("rooms").select("*").in("dormitory_id", dormitoryIds).order("id").range(from, to),
  )
  return rooms.sort((a, b) => a.room_number.localeCompare(b.room_number, "en", { numeric: true }))
}

export const hasSpace = (room: { occupied: number; capacity: number }) => room.occupied < room.capacity
