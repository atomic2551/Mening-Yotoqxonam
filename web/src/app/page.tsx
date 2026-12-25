import Link from "next/link"
import { Building2, FileText, MapPin } from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { getSession, unwrap } from "@/lib/auth"

const STEPS = [
  { icon: Building2, title: "Yotoqxona tanlang", text: "Xonalar, narx va bo'sh joylarni ko'ring." },
  { icon: FileText, title: "Ariza yuboring", text: "Admin javobi va ajratilgan xona kabinetingizda ko'rinadi." },
  { icon: MapPin, title: "Davomatni belgilang", text: "Kechqurun Android ilovada bir tugma bilan. Aniq koordinatangiz saqlanmaydi." },
]

export default async function HomePage() {
  const { supabase, user } = await getSession()
  const dorms = unwrap(await supabase.from("dormitories").select("available_spots").eq("is_active", true))
  const free = dorms.reduce((n, d) => n + d.available_spots, 0)

  return (
    <div className="flex min-h-screen flex-col">
      <SiteHeader />
      <main className="flex-1">
        <section className="border-b border-border bg-muted/30">
          <div className="mx-auto flex max-w-6xl flex-col items-start gap-6 px-4 py-16 md:py-24">
            <h1 className="max-w-3xl text-balance text-4xl font-semibold tracking-tight md:text-5xl">Yotoqxonaga onlayn joylashing</h1>
            <p className="max-w-2xl text-pretty text-lg leading-relaxed text-muted-foreground">
              Xona tanlang, ariza yuboring va javobini kabinetingizda kuzating.
              {dorms.length > 0 && ` Hozir ${dorms.length} ta yotoqxonada ${free} ta bo'sh joy bor.`}
            </p>
            <div className="flex flex-wrap gap-3">
              <Link href="/dormitories" className="rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90">Yotoqxonalarni ko&apos;rish</Link>
              <Link href={user ? "/dashboard" : "/auth/sign-up"} className="rounded-md border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted">
                {user ? "Kabinetim" : "Ro'yxatdan o'tish"}
              </Link>
            </div>
          </div>
        </section>
        <section className="mx-auto max-w-6xl px-4 py-16">
          <h2 className="mb-8 text-2xl font-semibold tracking-tight">Qanday ishlaydi</h2>
          <ol className="grid gap-8 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.title} className="flex flex-col gap-2">
                <s.icon className="h-6 w-6 text-primary" aria-hidden />
                <h3 className="font-semibold">{s.title}</h3>
                <p className="leading-relaxed text-muted-foreground">{s.text}</p>
              </li>
            ))}
          </ol>
        </section>
      </main>
      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-6xl justify-between gap-4 px-4 py-6 text-sm text-muted-foreground">
          <span>Mening Yotoqxonam</span>
          <Link href="/privacy" className="hover:text-foreground">Maxfiylik</Link>
        </div>
      </footer>
    </div>
  )
}
