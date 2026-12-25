import type { Metadata } from "next"
import { redirect } from "next/navigation"
import { Page } from "@/components/page"
import { getSession } from "@/lib/auth"
import { AdminNav } from "./admin-nav"

export const metadata: Metadata = { title: "Boshqaruv" }

export default async function AdminLayout({ children }: { children: React.ReactNode }) {
  const { user, profile } = await getSession()
  if (!user) redirect("/auth/login?next=/admin")
  if (profile?.role !== "admin") {
    return <Page title="Ruxsat yo'q" description="Bu bo'lim faqat adminlar uchun."><span /></Page>
  }
  return (
    <Page title="Boshqaruv">
      <div className="flex flex-col gap-6">
        <AdminNav />
        {children}
      </div>
    </Page>
  )
}
