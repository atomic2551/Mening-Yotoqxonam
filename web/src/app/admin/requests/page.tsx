import Link from "next/link"
import { Empty, Panel } from "@/components/page"
import { PAGE_SIZE, Pager, pageNumber } from "@/components/pager"
import { SearchForm } from "@/components/search-form"
import { StatusBadge } from "@/components/status-badge"
import { unwrap } from "@/lib/auth"
import { cn, formatUzDateTime } from "@/lib/utils"
import { profileSearch, searchTerm } from "@/lib/validate"
import { requireAdmin } from "../guard"
import { HandleRequest } from "./handle-request"

const FILTERS = [["new", "Yangi"], ["in_progress", "Bajarilmoqda"], ["done", "Bajarilgan"], ["rejected", "Rad etilgan"]] as const
const CATEGORY: Record<string, string> = { repair: "Ta'mirlash", cleaning: "Tozalik", internet: "Internet", other: "Boshqa" }

export default async function RequestsPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin()
  const query = await searchParams
  const status = FILTERS.find(([s]) => s === query.status)?.[0] ?? "new"
  const page = pageNumber(query.page)
  const q = searchTerm(query.q)
  const open = status === "new" || status === "in_progress"

  let request = supabase
    .from("requests")
    .select("id, category, body, status, admin_note, created_at, profiles!inner(full_name, email, phone), dormitories(name), rooms(room_number)", { count: "exact" })
    .eq("status", status)
  if (q) request = request.or(profileSearch(q), { referencedTable: "profiles" })
  const result = await request
    .order("created_at", { ascending: open })
    .order("id")
    .range((page - 1) * PAGE_SIZE, page * PAGE_SIZE - 1)
  const requests = unwrap(result)

  return (
    <Panel title="So'rovlar" aside={`${result.count ?? 0} ta`}>
      <div className="flex gap-2 overflow-x-auto border-b border-border p-4">
        {FILTERS.map(([value, label]) => (
          <Link key={value} href={`/admin/requests?${new URLSearchParams({ status: value, ...(q && { q }) })}`} aria-current={value === status ? "true" : undefined}
            className={cn("whitespace-nowrap rounded-full px-3 py-1.5 text-sm", value === status ? "bg-primary text-primary-foreground" : "bg-muted")}>
            {label}
          </Link>
        ))}
      </div>
      <SearchForm q={q} hidden={{ status }} />
      {requests.length === 0 ? <Empty>{q ? "Bu holatda mos so'rov topilmadi." : "Bu holatda so'rov yo'q."}</Empty> : (
        <ul className="divide-y divide-border">
          {requests.map((r) => (
            <li key={r.id} className="flex flex-col gap-3 p-5 text-sm">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="font-medium">{CATEGORY[r.category]}: {r.dormitories.name}{r.rooms ? `, ${r.rooms.room_number}-xona` : ""}</p>
                  <p className="break-words text-muted-foreground">{[r.profiles.full_name || r.profiles.email, r.profiles.phone].filter(Boolean).join(" · ")}</p>
                  <p className="text-muted-foreground">{formatUzDateTime(r.created_at)}</p>
                </div>
                <StatusBadge status={r.status} />
              </div>
              <p className="whitespace-pre-wrap break-words rounded bg-muted/50 px-3 py-2">{r.body}</p>
              {r.admin_note && <p className="break-words text-muted-foreground">Admin javobi: {r.admin_note}</p>}
              {open && <HandleRequest id={r.id} isNew={r.status === "new"} />}
            </li>
          ))}
        </ul>
      )}
      <Pager page={page} total={result.count ?? 0} path="/admin/requests" params={{ status, ...(q && { q }) }} />
    </Panel>
  )
}
