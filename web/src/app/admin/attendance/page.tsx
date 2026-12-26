import { Empty, Panel } from "@/components/page"
import { StatusBadge } from "@/components/status-badge"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { fetchAll, unwrap } from "@/lib/auth"
import { formatUzDate, formatUzDateTime, todayInTashkent } from "@/lib/utils"
import { isDate } from "@/lib/validate"
import { requireAdmin } from "../guard"
import { ExportCsv } from "./export-csv"

const LABEL: Record<string, string> = { present: "Bor", absent: "Hududda emas", excused: "Sababli", missing: "Belgilanmagan" }

export default async function AttendancePage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  const { supabase } = await requireAdmin()
  const params = await searchParams
  const today = todayInTashkent()
  const date = isDate(params.date) && params.date <= today ? params.date : today
  const dorms = unwrap(await supabase.from("dormitories").select("id, name").order("name"))
  const dorm = dorms.find((d) => d.id === params.dormitory) ?? dorms[0]
  const rows = dorm
    ? await fetchAll((from, to) => supabase.rpc("attendance_report", { p_dormitory_id: dorm.id, p_date: date }).range(from, to))
    : []
  const count = (s: string) => rows.filter((r) => r.status === s).length

  return (
    <Panel title="Davomat" aside={`${formatUzDate(date)}: ${count("present")} bor, ${count("absent")} hududda emas, ${count("excused")} sababli, ${count("missing")} belgilanmagan`}>
      <form className="flex flex-col gap-2 border-b border-border p-4 sm:flex-row">
        <Select name="dormitory" aria-label="Yotoqxona" defaultValue={dorm?.id} className="sm:w-64">
          {dorms.map((d) => <option key={d.id} value={d.id}>{d.name}</option>)}
        </Select>
        <Input name="date" type="date" aria-label="Sana" defaultValue={date} max={today} className="sm:w-44" />
        <Button type="submit" variant="outline">Ko&apos;rsatish</Button>
        {rows.length > 0 && (
          <ExportCsv fileName={`davomat-${date}.csv`} rows={[
            ["Xona", "Ism", "Telefon", "Holat", "Masofa (m)", "Qo'lda", "Vaqt"],
            ...rows.map((r) => [r.room_number, r.full_name, r.phone?.replace("+", "") ?? null, LABEL[r.status], r.distance_m, r.is_manual ? "ha" : null, r.checked_at ? formatUzDateTime(r.checked_at) : null]),
          ]} />
        )}
      </form>
      {rows.length === 0 ? <Empty>Bu sanada yashovchi yo&apos;q.</Empty> : (
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-muted-foreground">
              <tr>{["Xona", "Ism", "Telefon", "Holat", "Masofa", "Vaqt"].map((h) => <th key={h} className="whitespace-nowrap px-5 py-3 font-medium">{h}</th>)}</tr>
            </thead>
            <tbody className="divide-y divide-border">
              {rows.map((r) => (
                <tr key={r.user_id}>
                  <td className="px-5 py-3">{r.room_number}</td>
                  <td className="px-5 py-3 font-medium">{r.full_name}</td>
                  <td className="whitespace-nowrap px-5 py-3">{r.phone}</td>
                  <td className="px-5 py-3"><StatusBadge status={r.status} /></td>
                  <td className="whitespace-nowrap px-5 py-3">{r.is_manual ? "Qo'lda" : r.distance_m != null ? `${r.distance_m} m` : ""}</td>
                  <td className="whitespace-nowrap px-5 py-3">{r.checked_at ? formatUzDateTime(r.checked_at) : ""}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </Panel>
  )
}
