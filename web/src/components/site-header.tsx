import Link from "next/link"
import { Building2 } from "lucide-react"
import { createClient } from "@/lib/supabase/server"
import { SignOutButton } from "./sign-out-button"

export async function SiteHeader() {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()

  let isAdmin = false
  if (user) {
    const { data: profile } = await supabase
      .from("profiles")
      .select("role")
      .eq("id", user.id)
      .maybeSingle()
    isAdmin = profile?.role === "admin"
  }

  return (
    <header className="border-b border-border bg-background/80 backdrop-blur sticky top-0 z-40">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
        <Link href="/" className="flex items-center gap-2">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Building2 className="h-5 w-5" />
          </div>
          <div className="flex flex-col leading-none">
            <span className="font-semibold text-foreground">
              Mening Yotoqxonam
            </span>
            <span className="text-xs text-muted-foreground">
              Shaffof talabalar turar-joyi
            </span>
          </div>
        </Link>

        <nav className="hidden items-center gap-6 text-sm font-medium text-muted-foreground md:flex">
          <Link href="/dormitories" className="hover:text-foreground">
            Yotoqxonalar
          </Link>
          {user && (
            <Link href="/dashboard" className="hover:text-foreground">
              Kabinet
            </Link>
          )}
          {isAdmin && (
            <Link href="/admin" className="hover:text-foreground">
              Admin
            </Link>
          )}
        </nav>

        <div className="flex items-center gap-2">
          {user ? (
            <SignOutButton />
          ) : (
            <>
              <Link
                href="/auth/login"
                className="text-sm font-medium text-muted-foreground hover:text-foreground px-3 py-2"
              >
                Kirish
              </Link>
              <Link
                href="/auth/sign-up"
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90"
              >
                Ro&apos;yxatdan o&apos;tish
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
