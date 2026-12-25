import { Panel } from "@/components/page"
import { unwrap } from "@/lib/auth"
import { requireAdmin } from "../guard"
import { AddAdmin, RemoveAdmin } from "./team-actions"

export default async function TeamPage() {
  const { supabase, user } = await requireAdmin()
  const admins = unwrap(await supabase.from("profiles").select("id, full_name, email").eq("role", "admin").order("email"))
  return (
    <Panel title="Adminlar" aside="Adminlar barcha talabalar ma'lumotini ko'radi">
      <AddAdmin />
      <ul className="divide-y divide-border">
        {admins.map((a) => (
          <li key={a.id} className="flex items-center justify-between gap-3 p-5 text-sm">
            <span className="min-w-0"><span className="font-medium">{a.full_name}</span><span className="block break-words text-muted-foreground">{a.email}</span></span>
            {a.id === user.id ? <span className="text-muted-foreground">Siz</span> : <RemoveAdmin email={a.email ?? ""} />}
          </li>
        ))}
      </ul>
    </Panel>
  )
}
