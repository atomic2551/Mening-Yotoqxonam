import { redirect } from "next/navigation"
import { SiteHeader } from "@/components/site-header"
import { createClient } from "@/lib/supabase/server"
import { ApplyForm } from "./apply-form"

export const dynamic = "force-dynamic"

export default async function ApplyPage({
  searchParams,
}: {
  searchParams: Promise<{ dormitoryId?: string }>
}) {
  const { dormitoryId } = await searchParams
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) redirect("/auth/login")

  const { data: dormitories } = await supabase
    .from("dormitories")
    .select("id, name, university")
    .order("name")

  const { data: rooms } = await supabase
    .from("rooms")
    .select("id, dormitory_id, room_number, capacity, occupied, price")
    .order("room_number")

  return (
    <div className="min-h-screen flex flex-col">
      <SiteHeader />
      <main className="flex-1">
        <div className="border-b border-border bg-muted/30">
          <div className="mx-auto max-w-3xl px-4 py-10">
            <h1 className="text-3xl font-semibold tracking-tight mb-2">
              Ariza berish
            </h1>
            <p className="text-muted-foreground leading-relaxed">
              Yotoqxona va xonani tanlab, arizangizni yuboring.
            </p>
          </div>
        </div>
        <div className="mx-auto max-w-3xl px-4 py-10">
          <ApplyForm
            userId={user.id}
            initialDormitoryId={dormitoryId ?? ""}
            dormitories={dormitories ?? []}
            rooms={rooms ?? []}
          />
        </div>
      </main>
    </div>
  )
}
