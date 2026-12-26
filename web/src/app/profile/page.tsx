import type { Metadata } from "next"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Page } from "@/components/page"
import { getSession } from "@/lib/auth"
import { ProfileForm } from "./profile-form"

export const metadata: Metadata = { title: "Profil" }

export default async function ProfilePage() {
  const { user, profile } = await getSession()
  if (!user) redirect("/auth/login?next=/profile")
  return (
    <Page title="Profil" description="Ariza berish uchun barcha maydonlar to'ldirilgan bo'lishi kerak.">
      <div className="max-w-md rounded-xl border border-border bg-card p-6">
        <ProfileForm userId={user.id} fullName={profile?.full_name ?? ""} phone={profile?.phone ?? ""} gender={profile?.gender ?? ""} />
        <Link href="/auth/update-password" className="mt-6 block text-sm text-primary hover:underline">Parolni almashtirish</Link>
      </div>
    </Page>
  )
}
