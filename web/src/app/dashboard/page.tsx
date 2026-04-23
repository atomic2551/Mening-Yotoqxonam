import Link from "next/link"
import { redirect } from "next/navigation"
import {
  CalendarCheck2,
  CircleCheck,
  CircleX,
  FileText,
  MapPin,
  Smartphone,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"
import { formatUzDate, formatUzDateTime } from "@/lib/utils"

export const dynamic = "force-dynamic"

export default async function DashboardPage() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  if (!user) redirect("/auth/login")

  const { data: profile } = await supabase
    .from("profiles")
    .select("*")
    .eq("id", user.id)
    .maybeSingle()

  const { data: attendanceRows } = await supabase
    .from("attendance")
    .select("*, dormitories(name)")
    .eq("user_id", user.id)
    .order("date", { ascending: false })
    .limit(30)

  const { data: applications } = await supabase
    .from("applications")
    .select("*, dormitories(name), rooms(room_number)")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false })
    .limit(5)

  const attendance = attendanceRows ?? []
  const present = attendance.filter((a) => a.is_inside).length
  const total = attendance.length
  const latest = attendance[0]

  const today = new Date().toISOString().slice(0, 10)
  const todayRow = attendance.find((a) => a.date === today)

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <div className="flex flex-col gap-2">
              <h1 className="text-3xl font-semibold tracking-tight">
                Salom, {profile?.full_name ?? user.email}
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                Davomatingiz, arizalaringiz va hisob ma&apos;lumotlari.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10 grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                    <CalendarCheck2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h2 className="font-semibold">Bugungi davomat</h2>
                    <p className="text-xs text-muted-foreground">
                      {formatUzDate(today)}
                    </p>
                  </div>
                </div>
                {todayRow ? (
                  <Badge
                    variant={todayRow.is_inside ? "success" : "destructive"}
                  >
                    {todayRow.is_inside ? "BOR" : "YO'Q"}
                  </Badge>
                ) : (
                  <Badge variant="outline">Hali belgilanmagan</Badge>
                )}
              </div>

              {todayRow ? (
                <div className="rounded-lg border border-border bg-muted/40 p-4 flex items-center gap-3">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  <div className="text-sm flex-1">
                    <div>
                      {todayRow.distance_m != null
                        ? `Masofa: ${Number(todayRow.distance_m).toFixed(0)} m`
                        : "Masofa ko'rsatilmagan"}
                    </div>
                    <div className="text-muted-foreground">
                      Vaqt: {formatUzDateTime(todayRow.checked_at)}
                    </div>
                  </div>
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border p-4 flex items-start gap-3">
                  <Smartphone className="h-4 w-4 mt-0.5 text-muted-foreground" />
                  <div className="text-sm text-muted-foreground">
                    Bugun hali davomat qayd etilmagan. Android ilovaga kirib
                    &quot;Davomatni tekshirish&quot; tugmasini bosing.
                  </div>
                </div>
              )}
            </div>

            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="font-semibold">Oxirgi 30 kun tarixi</h2>
                <div className="text-sm text-muted-foreground">
                  <span className="font-semibold text-foreground">
                    {present}
                  </span>
                  /{total} kun
                </div>
              </div>

              {attendance.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Davomat yozuvlari topilmadi.
                </p>
              ) : (
                <div className="flex flex-col gap-2">
                  {attendance.map((a) => (
                    <div
                      key={a.id}
                      className="flex items-center justify-between rounded-lg border border-border px-4 py-2.5 text-sm"
                    >
                      <div className="flex items-center gap-3">
                        {a.is_inside ? (
                          <CircleCheck className="h-4 w-4 text-success" />
                        ) : (
                          <CircleX className="h-4 w-4 text-destructive" />
                        )}
                        <span className="font-medium">
                          {formatUzDate(a.date)}
                        </span>
                      </div>
                      <div className="flex items-center gap-3">
                        {a.distance_m != null && (
                          <span className="text-muted-foreground text-xs">
                            {Number(a.distance_m).toFixed(0)} m
                          </span>
                        )}
                        <Badge
                          variant={a.is_inside ? "success" : "destructive"}
                        >
                          {a.is_inside ? "BOR" : "YO'Q"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          <aside className="flex flex-col gap-6">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="flex items-center gap-3 mb-4">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <FileText className="h-5 w-5" />
                </div>
                <h2 className="font-semibold">Mening arizalarim</h2>
              </div>

              {(applications ?? []).length === 0 ? (
                <div className="flex flex-col gap-3">
                  <p className="text-sm text-muted-foreground">
                    Hozircha ariza yuborilmagan.
                  </p>
                  <Link
                    href="/dormitories"
                    className="block text-center rounded-md bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                  >
                    Yotoqxona tanlash
                  </Link>
                </div>
              ) : (
                <div className="flex flex-col gap-3">
                  {(applications ?? []).map((app) => (
                    <div
                      key={app.id}
                      className="rounded-lg border border-border p-4"
                    >
                      <div className="flex items-start justify-between gap-2 mb-2">
                        <div className="text-sm font-medium">
                          {app.dormitories?.name ?? "Yotoqxona"}
                        </div>
                        <StatusBadge status={app.status} />
                      </div>
                      {app.rooms?.room_number && (
                        <div className="text-xs text-muted-foreground">
                          Xona #{app.rooms.room_number}
                        </div>
                      )}
                      <div className="text-xs text-muted-foreground mt-1">
                        {formatUzDate(app.created_at)}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {latest && (
              <div className="rounded-xl border border-border bg-muted/40 p-5 text-sm">
                <div className="font-medium mb-1">So&apos;nggi tekshiruv</div>
                <div className="text-muted-foreground leading-relaxed">
                  {formatUzDateTime(latest.checked_at)} &middot;{" "}
                  {latest.is_inside ? "hududda" : "hudud tashqarisida"}
                </div>
              </div>
            )}
          </aside>
        </div>
      </main>
    </div>
  )
}

function StatusBadge({ status }: { status: string }) {
  const map: Record<string, { label: string; variant: "success" | "destructive" | "secondary" | "default" }> = {
    pending: { label: "Ko'rib chiqilmoqda", variant: "secondary" },
    approved: { label: "Tasdiqlangan", variant: "success" },
    rejected: { label: "Rad etilgan", variant: "destructive" },
    cancelled: { label: "Bekor qilingan", variant: "secondary" },
  }
  const s = map[status] ?? { label: status, variant: "secondary" as const }
  return <Badge variant={s.variant}>{s.label}</Badge>
}
