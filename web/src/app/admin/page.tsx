import Link from "next/link"
import { redirect } from "next/navigation"
import {
  CircleCheck,
  CircleX,
  FileText,
  Users,
  Building2,
  CalendarCheck2,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { formatUzDate, formatUzDateTime } from "@/lib/utils"
import { ApplicationActions } from "./application-actions"

export const dynamic = "force-dynamic"

export default async function AdminPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("role, full_name")
    .eq("id", user.id)
    .maybeSingle()

  if (profile?.role !== "admin") {
    return (
      <div className="min-h-screen flex flex-col">
        <SiteHeader />
        <main className="flex-1 flex items-center justify-center px-4">
          <div className="max-w-md text-center">
            <h1 className="text-2xl font-semibold mb-2">Ruxsat yo&apos;q</h1>
            <p className="text-muted-foreground mb-6">
              Bu sahifa faqat adminlar uchun. Admin hisobingiz yo&apos;q.
            </p>
            <Link
              href="/"
              className="inline-block rounded-md bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground"
            >
              Bosh sahifaga
            </Link>
          </div>
        </main>
      </div>
    )
  }

  const today = new Date().toISOString().slice(0, 10)

  const [
    applicationsRes,
    pendingCountRes,
    totalStudentsRes,
    todayAttendanceRes,
    dormitoriesCountRes,
    recentAttendanceRes,
  ] = await Promise.all([
    supabase
      .from("applications")
      .select("*, profiles(full_name, email), dormitories(name), rooms(room_number)")
      .order("created_at", { ascending: false })
      .limit(20),
    supabase
      .from("applications")
      .select("id", { count: "exact", head: true })
      .eq("status", "pending"),
    supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "student"),
    supabase
      .from("attendance")
      .select("is_inside, user_id", { count: "exact" })
      .eq("date", today),
    supabase
      .from("dormitories")
      .select("id", { count: "exact", head: true }),
    supabase
      .from("attendance")
      .select("*, profiles(full_name, email), dormitories(name)")
      .eq("date", today)
      .order("checked_at", { ascending: false })
      .limit(15),
  ])

  const applications = applicationsRes.data ?? []
  const pendingCount = pendingCountRes.count ?? 0
  const totalStudents = totalStudentsRes.count ?? 0
  const todayPresent =
    todayAttendanceRes.data?.filter((r) => r.is_inside).length ?? 0
  const todayTotal = todayAttendanceRes.data?.length ?? 0
  const dormitoriesCount = dormitoriesCountRes.count ?? 0
  const recentAttendance = recentAttendanceRes.data ?? []

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <div className="flex flex-col gap-2">
              <div className="flex items-center gap-2">
                <Badge variant="default">Admin</Badge>
                <span className="text-sm text-muted-foreground">
                  {profile.full_name ?? user.email}
                </span>
              </div>
              <h1 className="text-3xl font-semibold tracking-tight">
                Boshqaruv paneli
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                Arizalar, davomat va yotoqxonalar statistikasi.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10 flex flex-col gap-8">
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatCard
              icon={<FileText className="h-5 w-5" />}
              label="Kutilayotgan arizalar"
              value={pendingCount}
            />
            <StatCard
              icon={<Users className="h-5 w-5" />}
              label="Jami talabalar"
              value={totalStudents}
            />
            <StatCard
              icon={<CalendarCheck2 className="h-5 w-5" />}
              label="Bugun davomatda"
              value={`${todayPresent}/${todayTotal}`}
            />
            <StatCard
              icon={<Building2 className="h-5 w-5" />}
              label="Yotoqxonalar"
              value={dormitoriesCount}
            />
          </div>

          <div className="grid gap-6 lg:grid-cols-5">
            <div className="lg:col-span-3 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-semibold">So&apos;nggi arizalar</h2>
                <span className="text-xs text-muted-foreground">
                  {applications.length} ta ko&apos;rsatilmoqda
                </span>
              </div>
              {applications.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground">
                  Arizalar topilmadi.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {applications.map((a) => (
                    <div key={a.id} className="flex flex-col gap-2 p-5">
                      <div className="flex items-start justify-between gap-3">
                        <div className="flex flex-col gap-0.5">
                          <span className="font-medium">
                            {a.profiles?.full_name ?? a.profiles?.email}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {a.dormitories?.name}
                            {a.rooms?.room_number
                              ? ` · Xona #${a.rooms.room_number}`
                              : " · Xona tanlanmagan"}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatUzDate(a.created_at)}
                          </span>
                        </div>
                        <ApplicationActions
                          applicationId={a.id}
                          status={a.status}
                        />
                      </div>
                      {a.note && (
                        <p className="text-sm text-muted-foreground bg-muted/40 rounded px-3 py-2">
                          {a.note}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div className="lg:col-span-2 rounded-xl border border-border bg-card">
              <div className="flex items-center justify-between p-5 border-b border-border">
                <h2 className="font-semibold">Bugungi davomat</h2>
                <span className="text-xs text-muted-foreground">
                  {formatUzDate(today)}
                </span>
              </div>
              {recentAttendance.length === 0 ? (
                <p className="p-5 text-sm text-muted-foreground">
                  Bugun hali davomat yo&apos;q.
                </p>
              ) : (
                <div className="flex flex-col divide-y divide-border">
                  {recentAttendance.map((r) => (
                    <div
                      key={r.id}
                      className="flex items-center justify-between gap-3 p-4"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {r.is_inside ? (
                          <CircleCheck className="h-4 w-4 text-success shrink-0" />
                        ) : (
                          <CircleX className="h-4 w-4 text-destructive shrink-0" />
                        )}
                        <div className="flex flex-col min-w-0">
                          <span className="text-sm font-medium truncate">
                            {r.profiles?.full_name ?? r.profiles?.email}
                          </span>
                          <span className="text-xs text-muted-foreground">
                            {formatUzDateTime(r.checked_at)}
                            {r.distance_m != null
                              ? ` · ${Number(r.distance_m).toFixed(0)} m`
                              : ""}
                          </span>
                        </div>
                      </div>
                      <Badge
                        variant={r.is_inside ? "success" : "destructive"}
                      >
                        {r.is_inside ? "BOR" : "YO'Q"}
                      </Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}

function StatCard({
  icon,
  label,
  value,
}: {
  icon: React.ReactNode
  label: string
  value: string | number
}) {
  return (
    <div className="flex items-center gap-4 rounded-xl border border-border bg-card p-5">
      <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-primary/10 text-primary">
        {icon}
      </div>
      <div className="flex flex-col">
        <span className="text-xs text-muted-foreground">{label}</span>
        <span className="text-2xl font-semibold">{value}</span>
      </div>
    </div>
  )
}
