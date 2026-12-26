import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Empty, Page, Panel } from "@/components/page"
import { StatusBadge } from "@/components/status-badge"
import { getSession, unwrap } from "@/lib/auth"
import { formatUzDate, formatUzDateTime, todayInTashkent } from "@/lib/utils"
import { CancelApplication } from "./cancel-application"

export const metadata: Metadata = { title: "Kabinet" }

export default async function DashboardPage() {
  const { supabase, user, profile } = await getSession()
  if (!user) redirect("/auth/login?next=/dashboard")

  const [residencyRes, applicationsRes, attendanceRes] = await Promise.all([
    supabase.from("residencies").select("start_date, rooms(room_number), dormitories(name, address, checkin_start, checkin_end)")
      .eq("user_id", user.id).is("end_date", null).maybeSingle(),
    supabase.from("applications").select("id, status, created_at, admin_note, dormitories(name), rooms(room_number)")
      .eq("user_id", user.id).order("created_at", { ascending: false }).limit(10),
    supabase.from("attendance").select("id, date, is_inside, excused, distance_m, checked_at")
      .eq("user_id", user.id).order("date", { ascending: false }).limit(30),
  ])
  const residency = unwrap(residencyRes)
  const applications = unwrap(applicationsRes)
  const attendance = unwrap(attendanceRes)
  const today = attendance.find((a) => a.date === todayInTashkent())
  const statusOf = (a: { is_inside: boolean; excused: boolean }) => (a.is_inside ? "present" : a.excused ? "excused" : "absent")

  return (
    <Page title={`Salom, ${profile?.full_name || user.email}`}>
      <div className="grid gap-6 lg:grid-cols-2">
        <Panel title="Mening xonam">
          {residency ? (
            <div className="flex flex-col gap-3 p-5 text-sm">
              <p className="text-lg font-semibold">{residency.dormitories.name}, {residency.rooms.room_number}-xona</p>
              <p className="text-muted-foreground">{[residency.dormitories.address, `${formatUzDate(residency.start_date)} dan beri`].filter(Boolean).join(" · ")}</p>
              <div className="flex items-center justify-between gap-3 rounded-lg bg-muted/50 p-4">
                <div>
                  <p className="font-medium">Bugungi davomat</p>
                  <p className="text-muted-foreground">
                    {today
                      ? formatUzDateTime(today.checked_at)
                      : `Android ilovada ${residency.dormitories.checkin_start.slice(0, 5)}-${residency.dormitories.checkin_end.slice(0, 5)} oralig'ida belgilang`}
                  </p>
                </div>
                <StatusBadge status={today ? statusOf(today) : "missing"} />
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-start gap-4 p-5 text-sm text-muted-foreground">
              Siz hali yotoqxonaga joylashmagansiz.
              {!applications.some((a) => a.status === "pending") && (
                <Link href="/dormitories" className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">Yotoqxona tanlash</Link>
              )}
            </div>
          )}
        </Panel>

        <Panel title="Arizalarim">
          {applications.length === 0 ? <Empty>Ariza yuborilmagan.</Empty> : (
            <ul className="divide-y divide-border">
              {applications.map((a) => (
                <li key={a.id} className="flex flex-col gap-2 p-5 text-sm">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="font-medium">{a.dormitories.name}{a.rooms ? `, ${a.rooms.room_number}-xona` : ""}</p>
                      <p className="text-muted-foreground">{formatUzDate(a.created_at)}</p>
                    </div>
                    <StatusBadge status={a.status} />
                  </div>
                  {a.admin_note && <p className="rounded bg-muted/50 px-3 py-2">Admin javobi: {a.admin_note}</p>}
                  {a.status === "pending" && <CancelApplication id={a.id} />}
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <div className="lg:col-span-2">
          <Panel title="Davomat tarixi" aside={attendance.length > 0 && `${attendance.filter((a) => a.is_inside).length}/${attendance.length} kun`}>
            {attendance.length === 0 ? <Empty>Davomat yozuvlari yo&apos;q.</Empty> : (
              <ul className="divide-y divide-border">
                {attendance.map((a) => (
                  <li key={a.id} className="flex items-center justify-between gap-3 px-5 py-3 text-sm">
                    <span>{formatUzDate(a.date)}</span>
                    <span className="flex items-center gap-3 text-muted-foreground">
                      {a.distance_m != null && `${a.distance_m} m`}
                      <StatusBadge status={statusOf(a)} />
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </Panel>
        </div>
      </div>
    </Page>
  )
}
