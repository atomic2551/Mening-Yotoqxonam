import Link from "next/link"
import { Empty, Panel } from "@/components/page"
import { unwrap } from "@/lib/auth"
import { formatUzDate, todayInTashkent } from "@/lib/utils"
import { requireAdmin } from "./guard"

export default async function AdminPage() {
  const { supabase } = await requireAdmin()
  const today = todayInTashkent()
  const [pending, residents, inside, dormsRes] = await Promise.all([
    supabase.from("applications").select("id", { count: "exact", head: true }).eq("status", "pending"),
    supabase.from("residencies").select("id", { count: "exact", head: true }).is("end_date", null),
    supabase.from("attendance").select("id", { count: "exact", head: true }).eq("date", today).eq("is_inside", true),
    supabase.from("dormitories").select("id, name, total_capacity, available_spots, is_active").order("name"),
  ])
  for (const r of [pending, residents, inside]) if (r.error) throw new Error(r.error.message)
  const dorms = unwrap(dormsRes)

  const stats = [
    { href: "/admin/applications", label: "Kutilayotgan arizalar", value: pending.count ?? 0 },
    { href: "/admin/residents", label: "Yashovchilar", value: residents.count ?? 0 },
    { href: "/admin/attendance", label: `Bugun belgilangan (${formatUzDate(today)})`, value: inside.count ?? 0 },
    { href: "/admin/dormitories", label: "Bo'sh joylar", value: dorms.reduce((n, d) => n + d.available_spots, 0) },
  ]

  return (
    <>
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <Link key={s.href} href={s.href} className="rounded-xl border border-border bg-card p-5 hover:border-primary">
            <p className="text-sm text-muted-foreground">{s.label}</p>
            <p className="mt-1 text-3xl font-semibold tabular-nums">{s.value}</p>
          </Link>
        ))}
      </div>
      <Panel title="Yotoqxonalar bandligi">
        {dorms.length === 0 ? (
          <Empty>Yotoqxona yo&apos;q. <Link href="/admin/dormitories/new" className="text-primary underline">Birinchisini qo&apos;shing</Link></Empty>
        ) : (
          <ul className="divide-y divide-border">
            {dorms.map((d) => (
              <li key={d.id} className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 text-sm">
                <Link href={`/admin/dormitories/${d.id}`} className="font-medium hover:underline">{d.name}{d.is_active ? "" : " (yashirilgan)"}</Link>
                <span className="tabular-nums text-muted-foreground">{d.total_capacity - d.available_spots}/{d.total_capacity} band</span>
              </li>
            ))}
          </ul>
        )}
      </Panel>
    </>
  )
}
