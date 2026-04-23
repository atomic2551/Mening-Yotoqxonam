import Link from "next/link"
import { notFound } from "next/navigation"
import {
  ArrowLeft,
  CheckCircle2,
  MapPin,
  Star,
  Users,
  Wifi,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { createClient } from "@/lib/supabase/server"
import { Badge } from "@/components/ui/badge"

export const dynamic = "force-dynamic"

type Room = {
  id: string
  room_number: string
  capacity: number
  occupied: number
  price: number | null
}

export default async function DormitoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>
}) {
  const { id } = await params
  const supabase = await createClient()

  const { data: dorm } = await supabase
    .from("dormitories")
    .select("*")
    .eq("id", id)
    .maybeSingle()

  if (!dorm) {
    notFound()
  }

  const { data: rooms } = await supabase
    .from("rooms")
    .select("*")
    .eq("dormitory_id", id)
    .order("room_number")

  const amenities: string[] = Array.isArray(dorm.amenities) ? dorm.amenities : []
  const roomList = (rooms ?? []) as Room[]

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <div className="mx-auto max-w-6xl px-4 py-6">
          <Link
            href="/dormitories"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" />
            Barcha yotoqxonalar
          </Link>
        </div>

        <div className="mx-auto max-w-6xl px-4">
          <div className="relative h-64 md:h-80 w-full overflow-hidden rounded-2xl bg-muted">
            {dorm.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={dorm.image_url}
                alt={dorm.name}
                className="h-full w-full object-cover"
              />
            ) : null}
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-8 grid gap-8 lg:grid-cols-3">
          <div className="lg:col-span-2 flex flex-col gap-8">
            <div className="flex flex-col gap-3">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="success">
                  {dorm.available_spots} bo&apos;sh joy
                </Badge>
                {dorm.gender !== "mixed" && (
                  <Badge variant="secondary">
                    {dorm.gender === "male" ? "Erkaklar" : "Ayollar"}
                  </Badge>
                )}
                {dorm.rating != null && (
                  <div className="flex items-center gap-1 text-sm">
                    <Star className="h-4 w-4 fill-primary text-primary" />
                    <span className="font-medium">
                      {Number(dorm.rating).toFixed(1)}
                    </span>
                  </div>
                )}
              </div>
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight text-balance">
                {dorm.name}
              </h1>
              <p className="text-lg text-muted-foreground">
                {dorm.university}
              </p>
              {dorm.address && (
                <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                  <MapPin className="h-4 w-4" />
                  {dorm.address}
                </div>
              )}
            </div>

            {dorm.description && (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold">Haqida</h2>
                <p className="text-muted-foreground leading-relaxed text-pretty">
                  {dorm.description}
                </p>
              </div>
            )}

            {amenities.length > 0 && (
              <div className="flex flex-col gap-3">
                <h2 className="text-xl font-semibold">Sharoitlar</h2>
                <div className="grid gap-2 sm:grid-cols-2">
                  {amenities.map((a) => (
                    <div
                      key={a}
                      className="flex items-center gap-2 rounded-lg border border-border bg-card px-3 py-2 text-sm"
                    >
                      <CheckCircle2 className="h-4 w-4 text-success shrink-0" />
                      {a}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-col gap-3">
              <h2 className="text-xl font-semibold">Xonalar</h2>
              {roomList.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Hozircha xonalar qo&apos;shilmagan.
                </p>
              ) : (
                <div className="grid gap-3 sm:grid-cols-2">
                  {roomList.map((r) => {
                    const free = r.capacity - r.occupied
                    return (
                      <div
                        key={r.id}
                        className="flex flex-col gap-2 rounded-lg border border-border bg-card p-4"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-semibold">
                            Xona #{r.room_number}
                          </span>
                          <Badge
                            variant={free > 0 ? "success" : "destructive"}
                          >
                            {free > 0 ? `${free} bo'sh` : "To'la"}
                          </Badge>
                        </div>
                        <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                          <Users className="h-4 w-4" />
                          {r.capacity} kishilik
                        </div>
                        {r.price != null && (
                          <div className="text-sm">
                            <span className="font-semibold">
                              {Number(r.price).toLocaleString("uz-UZ")}
                            </span>
                            <span className="text-muted-foreground">
                              {" "}
                              so&apos;m/oy
                            </span>
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
              )}
            </div>
          </div>

          <aside className="lg:sticky lg:top-24 h-fit">
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6 shadow-sm">
              <div className="flex flex-col gap-1">
                <span className="text-sm text-muted-foreground">
                  Narx diapazoni
                </span>
                <span className="text-2xl font-semibold">
                  {dorm.price_min != null && dorm.price_max != null
                    ? `${Number(dorm.price_min).toLocaleString(
                        "uz-UZ",
                      )} - ${Number(dorm.price_max).toLocaleString("uz-UZ")}`
                    : "Narx ko'rsatilmagan"}
                </span>
                <span className="text-sm text-muted-foreground">
                  so&apos;m / oy
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3 pt-2 border-t border-border">
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">
                    Umumiy sig&apos;im
                  </span>
                  <span className="font-semibold">{dorm.total_capacity}</span>
                </div>
                <div className="flex flex-col gap-0.5">
                  <span className="text-xs text-muted-foreground">
                    Bo&apos;sh joy
                  </span>
                  <span className="font-semibold text-success">
                    {dorm.available_spots}
                  </span>
                </div>
              </div>

              {amenities.includes("Wi-Fi") && (
                <div className="flex items-center gap-2 text-sm text-muted-foreground pt-2 border-t border-border">
                  <Wifi className="h-4 w-4" />
                  Wi-Fi mavjud
                </div>
              )}

              <Link
                href={`/apply?dormitoryId=${dorm.id}`}
                className="mt-2 block text-center rounded-md bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Ariza berish
              </Link>
            </div>
          </aside>
        </div>
      </main>
    </div>
  )
}
