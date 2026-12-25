import type { Metadata } from "next"
import Link from "next/link"
import { notFound, redirect } from "next/navigation"
import { Page } from "@/components/page"
import { getSession, unwrap } from "@/lib/auth"
import { fetchRooms, hasSpace } from "@/lib/rooms"
import { isUuid } from "@/lib/validate"
import { ApplyForm } from "./apply-form"

export const metadata: Metadata = { title: "Ariza berish" }

export default async function ApplyPage({ searchParams }: { searchParams: Promise<{ dormitoryId?: string | string[] }> }) {
  const { dormitoryId } = await searchParams
  if (!isUuid(dormitoryId)) redirect("/dormitories")
  const { supabase, user, profile } = await getSession()
  if (!user) redirect(`/auth/login?next=${encodeURIComponent(`/apply?dormitoryId=${dormitoryId}`)}`)

  const [dormRes, rooms] = await Promise.all([
    supabase.from("dormitories").select("id, name, is_active").eq("id", dormitoryId).maybeSingle(),
    fetchRooms([dormitoryId]),
  ])
  const dorm = unwrap(dormRes)
  if (!dorm?.is_active) notFound()
  const complete = profile?.full_name && profile.phone && profile.gender

  return (
    <Page title="Ariza berish" description={dorm.name}>
      <div className="max-w-xl rounded-xl border border-border bg-card p-6">
        {complete ? (
          <ApplyForm dormitoryId={dorm.id} rooms={rooms.filter(hasSpace)} />
        ) : (
          <div className="flex flex-col items-start gap-4 text-sm">
            <p>Ariza berishdan oldin profilingizda ism, telefon va jinsni to&apos;ldiring.</p>
            <Link href="/profile" className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">Profilni to&apos;ldirish</Link>
          </div>
        )}
      </div>
    </Page>
  )
}
