import type { Metadata } from "next"
import { Page } from "@/components/page"

export const metadata: Metadata = { title: "Maxfiylik" }

export default function PrivacyPage() {
  return (
    <Page title="Maxfiylik" description="Tizim qanday ma'lumotni saqlaydi va uni kim ko'radi.">
      <div className="flex max-w-2xl flex-col gap-6 leading-relaxed">
        <section>
          <h2 className="mb-2 text-lg font-semibold">Saqlanadigan ma&apos;lumotlar</h2>
          <ul className="list-disc pl-5 text-muted-foreground">
            <li>Ism, email, telefon va jins</li>
            <li>Arizalar, izohlar va ajratilgan xona</li>
            <li>Davomat: sana, vaqt, hududda bo&apos;lgan-bo&apos;lmagani va binogacha masofa</li>
          </ul>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold">Joylashuv</h2>
          <p className="text-muted-foreground">
            Koordinata faqat siz davomat tugmasini bosganda yuboriladi. Server masofani hisoblaydi, koordinatani esa bazaga yozmaydi. Ilova joylashuvni fonda kuzatmaydi.
          </p>
        </section>
        <section>
          <h2 className="mb-2 text-lg font-semibold">Kim ko&apos;radi</h2>
          <p className="text-muted-foreground">
            Siz faqat o&apos;z ma&apos;lumotingizni, yotoqxona adminlari esa barcha talabalar ma&apos;lumotini ko&apos;radi. Ma&apos;lumotni tuzatish yoki o&apos;chirish uchun yotoqxona ma&apos;muriyatiga murojaat qiling.
          </p>
        </section>
      </div>
    </Page>
  )
}
