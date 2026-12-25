import Link from "next/link"
import type { Metadata } from "next"
import { MapPin, Users } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { getSession, unwrap } from "@/lib/auth"
import { Badge } from "@/components/ui/badge"
import { formatSum } from "@/lib/utils"

export const metadata: Metadata = { title: "Yotoqxonalar" }

export default async function DormitoriesPage() {
  const { supabase } = await getSession()
  const list = unwrap(
    await supabase.from("dormitories").select("*").eq("is_active", true).order("available_spots", { ascending: false }).order("name"),
  )

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-10">
            <div className="flex flex-col gap-2 max-w-2xl">
              <h1 className="text-3xl md:text-4xl font-semibold tracking-tight">
                Yotoqxonalar
              </h1>
              <p className="text-muted-foreground leading-relaxed">
                {list.length} ta yotoqxona topildi. Xonalarni solishtiring va
                sizga mos keluvchisini tanlang.
              </p>
            </div>
          </div>
        </div>

        <div className="mx-auto max-w-6xl px-4 py-10">
          {list.length === 0 ? (
            <div className="rounded-xl border border-dashed border-border p-12 text-center">
              <p className="text-muted-foreground">
                Hozircha yotoqxonalar mavjud emas.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {list.map((d) => (
                <Link
                  key={d.id}
                  href={`/dormitories/${d.id}`}
                  className="group flex flex-col overflow-hidden rounded-xl border border-border bg-card hover:border-primary transition-colors"
                >
                  <div className="relative h-44 w-full overflow-hidden bg-muted">
                    {d.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={d.image_url}
                        loading="lazy"
                        referrerPolicy="no-referrer"
                        alt={d.name}
                        className="h-full w-full object-cover transition-transform group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-muted-foreground">
                        Rasm yo&apos;q
                      </div>
                    )}
                    <div className="absolute left-3 top-3 flex gap-2">
                      <Badge variant={d.available_spots > 0 ? "success" : "secondary"}>
                        {d.available_spots} bo&apos;sh joy
                      </Badge>
                      {d.gender !== "mixed" && (
                        <Badge variant="secondary">
                          {d.gender === "male" ? "Erkaklar" : "Ayollar"}
                        </Badge>
                      )}
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-3 p-5">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <h3 className="font-semibold leading-tight">
                          {d.name}
                        </h3>
                        <p className="text-sm text-muted-foreground mt-0.5">
                          {d.university}
                        </p>
                      </div>
                    </div>

                    {d.address && (
                      <div className="flex items-start gap-1.5 text-sm text-muted-foreground">
                        <MapPin className="h-4 w-4 mt-0.5 shrink-0" />
                        <span className="line-clamp-1">{d.address}</span>
                      </div>
                    )}

                    <div className="mt-auto flex items-center justify-between pt-3 border-t border-border">
                      <div className="flex items-center gap-1.5 text-sm text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>{d.total_capacity} joy</span>
                      </div>
                      {d.price_min != null && (
                        <div className="text-sm">
                          <span className="font-semibold">
                            {formatSum(d.price_min)}
                          </span>
                          <span className="text-muted-foreground">
                            {" "}
                            so&apos;mdan/oy
                          </span>
                        </div>
                      )}
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  )
}
