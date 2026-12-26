import Link from "next/link"
import { Building2 } from "lucide-react"
import { getSession } from "@/lib/auth"
import { SignOutButton } from "./sign-out-button"

export async function SiteHeader() {
  const { user, profile } = await getSession()
  const links = [
    { href: "/dormitories", label: "Yotoqxonalar", show: true },
    { href: "/dashboard", label: "Kabinet", show: Boolean(user) },
    { href: "/profile", label: "Profil", show: Boolean(user) },
    { href: "/admin", label: "Boshqaruv", show: profile?.role === "admin" },
  ].filter((l) => l.show)

  const nav = links.map((l) => (
    <Link key={l.href} href={l.href} className="whitespace-nowrap hover:text-foreground">
      {l.label}
    </Link>
  ))

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4">
        <Link href="/" className="flex items-center gap-2">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" aria-hidden />
          </span>
          <span className="font-semibold leading-tight">Mening Yotoqxonam</span>
        </Link>
        <nav aria-label="Asosiy menyu" className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          {nav}
        </nav>
        <div className="flex shrink-0 items-center gap-2">
          {user ? (
            <SignOutButton />
          ) : (
            <>
              <Link href="/auth/login" className="px-2 py-2 text-sm font-medium text-muted-foreground hover:text-foreground">
                Kirish
              </Link>
              <Link href="/auth/sign-up" className="hidden rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 sm:block">
                Ro&apos;yxatdan o&apos;tish
              </Link>
            </>
          )}
        </div>
      </div>
      <nav aria-label="Mobil menyu" className="flex gap-5 overflow-x-auto px-4 pb-3 text-sm font-medium text-muted-foreground md:hidden">
        {nav}
      </nav>
    </header>
  )
}
