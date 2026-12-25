import { createServerClient, type CookieOptions } from "@supabase/ssr"
import { NextResponse, type NextRequest } from "next/server"
import type { Database } from "@/lib/database.types"
import { supabaseEnv } from "@/lib/env"

type CookieToSet = { name: string; value: string; options: CookieOptions }

const PROTECTED = ["/dashboard", "/admin", "/apply", "/profile", "/auth/update-password"]
const GUEST_ONLY = ["/auth/login", "/auth/sign-up", "/auth/sign-up-success", "/auth/forgot-password"]

export async function updateSession(request: NextRequest) {
  let response = NextResponse.next({ request })
  const { url, key } = supabaseEnv()

  const supabase = createServerClient<Database>(url, key, {
    cookies: {
      getAll: () => request.cookies.getAll(),
      setAll(cookiesToSet: CookieToSet[]) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value))
        response = NextResponse.next({ request })
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options))
      },
    },
  })

  const {
    data: { user },
  } = await supabase.auth.getUser()

  const { pathname, search } = request.nextUrl
  const matches = (paths: string[]) => paths.some((p) => pathname === p || pathname.startsWith(`${p}/`))

  // Yangilangan sessiya cookie'lari redirect javobida ham saqlanishi kerak.
  const redirect = (path: string, params?: Record<string, string>) => {
    const target = new URL(path, request.url)
    for (const [k, v] of Object.entries(params ?? {})) target.searchParams.set(k, v)
    const res = NextResponse.redirect(target)
    response.cookies.getAll().forEach((c) => res.cookies.set(c))
    return res
  }

  if (!user && matches(PROTECTED)) return redirect("/auth/login", { next: `${pathname}${search}` })
  if (user && matches(GUEST_ONLY)) return redirect("/dashboard")
  return response
}
