import Link from "next/link"
import {
  Building2,
  MapPin,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Star,
} from "lucide-react"
import { SiteHeader } from "@/components/site-header"
import { Badge } from "@/components/ui/badge"

const features = [
  {
    icon: Building2,
    title: "Shaffof yotoqxona profili",
    description:
      "Har bir yotoqxona uchun rasm, narx, xona turlari, sharoitlar va talabalar reytingi bitta joyda.",
  },
  {
    icon: MapPin,
    title: "Joylashuvga asoslangan davomat",
    description:
      "Android ilova GPS orqali tekshiradi: talaba hudud ichida bo'lsa avtomatik davomat qo'yiladi.",
  },
  {
    icon: Sparkles,
    title: "Online ariza va status",
    description:
      "Xona tanlab ariza yuboring, admin tasdiqlash yoki rad etish holatini real vaqtda kuzating.",
  },
  {
    icon: ShieldCheck,
    title: "Maxfiylik birinchi o'rinda",
    description:
      "GPS koordinatalar serverda saqlanmaydi. Server faqat 'ichkarida / tashqarida' statusini oladi.",
  },
]

const stats = [
  { value: "12+", label: "Bog'langan yotoqxona" },
  { value: "4.6", label: "O'rtacha reyting" },
  { value: "21:30", label: "Kunlik tekshiruv vaqti" },
  { value: "< 1s", label: "Davomat yozilish vaqti" },
]

export default function HomePage() {
  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />

      <main className="flex-1">
        <section className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-20 md:py-28">
            <div className="flex flex-col items-start gap-6 max-w-3xl">
              <Badge variant="secondary" className="gap-1.5">
                <Sparkles className="h-3.5 w-3.5" />
                MVP bosqichi
              </Badge>
              <h1 className="text-4xl md:text-6xl font-semibold tracking-tight text-balance">
                Talabalar yotoqxonasini raqamli va shaffof boshqaring
              </h1>
              <p className="text-lg md:text-xl text-muted-foreground leading-relaxed text-pretty">
                &quot;Mening Yotoqxonam&quot; &mdash; talaba xonani o&apos;zi tanlaydi,
                online ariza beradi, reyting qoldiradi va mobil ilova orqali
                joylashuvga asoslangan davomatdan o&apos;tadi. Admin esa
                hamma narsani bir dashboarddan boshqaradi.
              </p>

              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/dormitories"
                  className="rounded-md bg-primary px-6 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  Yotoqxonalarni ko&apos;rish
                </Link>
                <Link
                  href="/auth/sign-up"
                  className="rounded-md border border-border bg-background px-6 py-3 text-sm font-medium hover:bg-muted"
                >
                  Talaba sifatida ro&apos;yxatdan o&apos;tish
                </Link>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-6 pt-8 w-full">
                {stats.map((s) => (
                  <div key={s.label} className="flex flex-col gap-1">
                    <span className="text-2xl md:text-3xl font-semibold">
                      {s.value}
                    </span>
                    <span className="text-sm text-muted-foreground leading-relaxed">
                      {s.label}
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="flex flex-col gap-3 max-w-2xl mb-12">
            <Badge variant="outline" className="w-fit">
              Nima uchun farqli
            </Badge>
            <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-balance">
              Talaba tajribasini birinchi o&apos;ringa qo&apos;yadigan platforma
            </h2>
            <p className="text-muted-foreground leading-relaxed text-pretty">
              Eski tizimlardan farqli o&apos;laroq, bu platforma talabaga
              ma&apos;lumot, tanlov va nazorat beradi.
            </p>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {features.map((f) => (
              <div
                key={f.title}
                className="flex gap-4 rounded-xl border border-border bg-card p-6"
              >
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-primary/10 text-primary">
                  <f.icon className="h-5 w-5" />
                </div>
                <div className="flex flex-col gap-1.5">
                  <h3 className="font-semibold">{f.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {f.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="border-t border-border bg-muted/30">
          <div className="mx-auto max-w-6xl px-4 py-20">
            <div className="grid gap-12 md:grid-cols-2 md:items-center">
              <div className="flex flex-col gap-4">
                <Badge variant="outline" className="w-fit gap-1.5">
                  <Smartphone className="h-3.5 w-3.5" />
                  Android ilova
                </Badge>
                <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-balance">
                  Kechki davomat endi avtomatik
                </h2>
                <p className="text-muted-foreground leading-relaxed text-pretty">
                  Ilova har kuni talabaning yotoqxona hududida ekanligini
                  tekshiradi. GPS koordinata qurilma ichida qoladi &mdash; server
                  faqat &quot;bor&quot; yoki &quot;yo&apos;q&quot; statusini oladi.
                </p>
                <ul className="flex flex-col gap-3 pt-2">
                  {[
                    "Haversine formulasi bilan on-device hisoblash",
                    "Faqat boolean status serverga yuboriladi",
                    "Tarix 60 kun mahalliy saqlanadi",
                    "Istalgan vaqtda o'chirish mumkin",
                  ].map((t) => (
                    <li key={t} className="flex items-start gap-2 text-sm">
                      <Star className="h-4 w-4 mt-0.5 text-primary shrink-0" />
                      <span>{t}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="rounded-2xl border border-border bg-background p-8 shadow-sm">
                <div className="flex items-center gap-3 mb-6">
                  <div className="flex h-10 w-10 items-center justify-center rounded-full bg-success/15 text-success">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <div className="font-medium">Bugungi davomat</div>
                    <div className="text-xs text-muted-foreground">
                      23 apr 2026, 21:32
                    </div>
                  </div>
                  <Badge variant="success" className="ml-auto">
                    BOR
                  </Badge>
                </div>
                <div className="flex flex-col gap-2 text-sm">
                  {[
                    { d: "22 apr", s: "BOR" },
                    { d: "21 apr", s: "BOR" },
                    { d: "20 apr", s: "YO'Q" },
                    { d: "19 apr", s: "BOR" },
                  ].map((row) => (
                    <div
                      key={row.d}
                      className="flex items-center justify-between rounded-md border border-border px-4 py-2.5"
                    >
                      <span className="text-muted-foreground">{row.d}</span>
                      <Badge
                        variant={row.s === "BOR" ? "success" : "destructive"}
                      >
                        {row.s}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-6xl px-4 py-20">
          <div className="rounded-2xl border border-border bg-primary p-10 md:p-14 text-primary-foreground">
            <div className="flex flex-col gap-4 max-w-2xl">
              <h2 className="text-3xl md:text-4xl font-semibold tracking-tight text-balance">
                Yotoqxonangizni tanlang va bugunoq ariza bering
              </h2>
              <p className="opacity-90 leading-relaxed text-pretty">
                Ro&apos;yxatdan o&apos;ting, xonalarni solishtiring va bir bosish
                bilan ariza yuboring.
              </p>
              <div className="flex flex-wrap gap-3 pt-2">
                <Link
                  href="/dormitories"
                  className="rounded-md bg-background px-6 py-3 text-sm font-medium text-foreground hover:bg-background/90"
                >
                  Yotoqxonalarni ko&apos;rish
                </Link>
                <Link
                  href="/auth/sign-up"
                  className="rounded-md border border-primary-foreground/30 px-6 py-3 text-sm font-medium hover:bg-primary-foreground/10"
                >
                  Hisob yaratish
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto max-w-6xl px-4 py-8 text-sm text-muted-foreground flex flex-col md:flex-row items-center justify-between gap-4">
          <span>
            &copy; 2026 Mening Yotoqxonam. Talabalar farovonligi uchun.
          </span>
          <div className="flex items-center gap-6">
            <Link href="/dormitories" className="hover:text-foreground">
              Yotoqxonalar
            </Link>
            <Link href="/auth/login" className="hover:text-foreground">
              Kirish
            </Link>
          </div>
        </div>
      </footer>
    </div>
  )
}
