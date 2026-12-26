import Link from "next/link"
import { Empty, Panel } from "@/components/page"
import { PAGE_SIZE, Pager, pageNumber } from "@/components/pager"
import { SearchForm } from "@/components/search-form"
import { StatusBadge } from "@/components/status-badge"
import { unwrap } from "@/lib/auth"
import { fetchRooms, hasSpace } from "@/lib/rooms"
import { cn, formatUzDateTime } from "@/lib/utils"
import { profileSearch, searchTerm } from "@/lib/validate"
import { requireAdmin } from "../guard"
import { DecideApplication } from "./decide-application"

const FILTERS = [["pending", "Kutilayotgan"], ["approved", "Tasdiqlangan"], ["rejected", "Rad etilgan"], ["cancelled", "Bekor qilingan"]] as const

const GENDER: Record<string, string> = { male: "erkak", female: "ayol" }

export default async function ApplicationsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin()
  const query = await searchParams
  const status = FILTERS.find(([s]) => s === query.status)?.[0] ?? "pending"
  const page = pageNumber(query.page)

  const q = searchTerm(query.q)

  let request = supabase
    .from("applications")
    .select("id, status, note, admin_note, created_at, room_id, dormitory_id, profiles!inner(full_name, email, phone, gender), dormitories(name), rooms(room_number)", { count: "exact" })
    .eq("status", status)
  if (q) request = request.or(profileSearch(q), { referencedTable: "profiles" })
  const result = await request
    // Navbat adolatli bo'lishi uchun kutilayotganlar eskisidan boshlanadi.
    .order("created_at", { ascending: status === "pending" })
    .order("id")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  const applications = unwrap(result)

  const dormIds = [...new Set(applications.map((a) => a.dormitory_id))]
  const rooms = status === "pending" ? (await fetchRooms(dormIds)).filter(hasSpace) : []

  return (
    <Panel title="Arizalar" aside={`${result.count ?? 0} ta`}>
      <div className="flex gap-2 overflow-x-auto border-b border-border p-4">
        {FILTERS.map(([value, label]) => (
          <Link key={value} href={`/admin/applications?${new URLSearchParams({ status: value, ...(q && { q }) })}`} aria-current={value === status ? "true" : undefined}
            className={cn("whitespace-nowrap rounded-full px-3 py-1.5 text-sm", value === status ? "bg-primary text-primary-foreground" : "bg-muted")}>
            {label}
          </Link>
        ))}
      </div>
      <SearchForm q={q} hidden={{ status }} />
      {applications.length === 0 ? <Empty>{q ? "Bu holatda mos ariza topilmadi." : "Bu holatda ariza yo'q."}</Empty> : (
        <ul className="divide-y divide-border">
          {applications.map((a) => (
            <li key={a.id} className="flex flex-col gap-3 p-5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{a.profiles.full_name || a.profiles.email}</p>
                  <p className="break-words text-muted-foreground">
                    {[a.profiles.phone, a.profiles.email, GENDER[a.profiles.gender ?? ""]].filter(Boolean).join(" · ")}
                  </p>
                  <p className="mt-1">{a.dormitories.name}{a.rooms ? `, ${a.rooms.room_number}-xona` : ", xona tanlanmagan"}</p>
                  <p className="text-muted-foreground">{formatUzDateTime(a.created_at)}</p>
                </div>
                <StatusBadge status={a.status} />
              </div>
              {a.note && <p className="whitespace-pre-wrap break-words rounded bg-muted/50 px-3 py-2">{a.note}</p>}
              {a.admin_note && <p className="break-words text-muted-foreground">Admin javobi: {a.admin_note}</p>}
              {a.status === "pending" && (
                <DecideApplication id={a.id} preferredRoomId={a.room_id} rooms={rooms.filter((r) => r.dormitory_id === a.dormitory_id)} />
              )}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={result.count ?? 0} path="/admin/applications" params={{ status, ...(q && { q }) }} />
    </Panel>
  )
}
