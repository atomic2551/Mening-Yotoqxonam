import Link from "next/link"
import { Empty, Panel } from "@/components/page"
import { unwrap } from "@/lib/auth"
import { requireAdmin } from "../guard"

export default async function AdminDormitoriesPage() {
  const { supabase } = await requireAdmin()
  const dorms = unwrap(await supabase.from("dormitories").select("id, name, address, total_capacity, available_spots, is_active").order("name"))
  return (
    <Panel title="Yotoqxonalar" aside={<Link href="/admin/dormitories/new" className="rounded-md bg-primary px-4 py-2 font-medium text-primary-foreground">Qo&apos;shish</Link>}>
      {dorms.length === 0 ? <Empty>Hali yotoqxona qo&apos;shilmagan.</Empty> : (
        <ul className="divide-y divide-border">
          {dorms.map((d) => (
            <li key={d.id}>
              <Link href={`/admin/dormitories/${d.id}`} className="flex items-center justify-between gap-3 p-5 text-sm hover:bg-muted/40">
                <span>
                  <span className="font-medium">{d.name}</span>{!d.is_active && " (yashirilgan)"}
                  <span className="block text-muted-foreground">{d.address}</span>
                </span>
                <span className="whitespace-nowrap text-muted-foreground">{d.available_spots}/{d.total_capacity} bo&apos;sh</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  )
}
