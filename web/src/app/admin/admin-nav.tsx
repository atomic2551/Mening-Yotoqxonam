"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { cn } from "@/lib/utils"

const TABS = [
  ["/admin", "Umumiy"],
  ["/admin/applications", "Arizalar"],
  ["/admin/residents", "Yashovchilar"],
  ["/admin/attendance", "Davomat"],
  ["/admin/requests", "So'rovlar"],
  ["/admin/dormitories", "Yotoqxonalar"],
  ["/admin/team", "Adminlar"],
] as const

export function AdminNav() {
  const pathname = usePathname()
  return (
    <nav aria-label="Boshqaruv bo'limlari" className="-mt-2 flex gap-1 overflow-x-auto border-b border-border">
      {TABS.map(([href, label]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href)
        return (
          <Link
            key={href} href={href} aria-current={active ? "page" : undefined}
            className={cn("whitespace-nowrap border-b-2 px-3 py-2.5 text-sm font-medium",
              active ? "border-primary text-foreground" : "border-transparent text-muted-foreground hover:text-foreground")}
          >
            {label}
          </Link>
        )
      })}
    </nav>
  )
}
