import { Empty, Panel } from "@/components/page"
import { PAGE_SIZE, Pager, pageNumber } from "@/components/pager"
import { SearchForm } from "@/components/search-form"
import { unwrap } from "@/lib/auth"
import { fetchRooms, hasSpace } from "@/lib/rooms"
import { formatUzDate } from "@/lib/utils"
import { profileSearch, searchTerm } from "@/lib/validate"
import { requireAdmin } from "../guard"
import { ResidentActions } from "./resident-actions"

export default async function ResidentsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin()
  const params = await searchParams
  const q = searchTerm(params.q)
  const page = pageNumber(params.page)

  let query = supabase
    .from("residencies")
    .select("id, start_date, dormitory_id, room_id, profiles!inner(full_name, email, phone), dormitories(name), rooms(room_number)", { count: "exact" })
    .is("end_date", null)
  if (q) query = query.or(profileSearch(q), { referencedTable: "profiles" })
  const result = await query.order("start_date", { ascending: false }).order("id").range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  const residents = unwrap(result)

  const dormIds = [...new Set(residents.map((r) => r.dormitory_id))]
  const rooms = (await fetchRooms(dormIds)).filter(hasSpace)

  return (
    <Panel title="Yashovchilar" aside={`${result.count ?? 0} ta`}>
      <SearchForm q={q} />
      {residents.length === 0 ? <Empty>{q ? "Hech kim topilmadi." : "Hali hech kim joylashtirilmagan. Arizani tasdiqlasangiz, talaba shu yerda ko'rinadi."}</Empty> : (
        <ul className="divide-y divide-border">
          {residents.map((r) => (
            <li key={r.id} className="flex flex-col justify-between gap-3 p-5 text-sm md:flex-row md:items-center">
              <div className="min-w-0">
                <p className="font-medium">{r.profiles.full_name || r.profiles.email}</p>
                <p className="break-words text-muted-foreground">{[r.profiles.phone, r.profiles.email].filter(Boolean).join(" · ")}</p>
                <p>{r.dormitories.name}, {r.rooms.room_number}-xona · {formatUzDate(r.start_date)} dan beri</p>
              </div>
              <ResidentActions id={r.id} name={r.profiles.full_name || r.profiles.email || ""}
                rooms={rooms.filter((x) => x.dormitory_id === r.dormitory_id && x.id !== r.room_id)} />
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={result.count ?? 0} path="/admin/residents" params={q ? { q } : {}} />
    </Panel>
  )
}
