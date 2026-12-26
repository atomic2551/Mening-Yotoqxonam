import { Badge } from "@/components/ui/badge"

const STATUS = {
  pending: { label: "Ko'rib chiqilmoqda", variant: "secondary" },
  approved: { label: "Tasdiqlangan", variant: "success" },
  rejected: { label: "Rad etilgan", variant: "destructive" },
  cancelled: { label: "Bekor qilingan", variant: "secondary" },
  present: { label: "Bor", variant: "success" },
  absent: { label: "Hududda emas", variant: "destructive" },
  excused: { label: "Sababli", variant: "secondary" },
  new: { label: "Yangi", variant: "secondary" },
  in_progress: { label: "Bajarilmoqda", variant: "default" },
  done: { label: "Bajarilgan", variant: "success" },
  missing: { label: "Belgilanmagan", variant: "outline" },
} as const

export function StatusBadge({ status }: { status: string }) {
  const s = STATUS[status as keyof typeof STATUS]
  return <Badge variant={s?.variant ?? "secondary"}>{s?.label ?? status}</Badge>
}
