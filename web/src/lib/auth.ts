import { cache } from "react"
import { createClient } from "@/lib/supabase/server"

/** Joriy foydalanuvchi va profili; bitta so'rov ichida bir marta yuklanadi. */
export const getSession = cache(async () => {
  const supabase = await createClient()
  const {
    data: { user },
  } = await supabase.auth.getUser()
  if (!user) return { supabase, user: null, profile: null }
  const { data: profile, error } = await supabase.from("profiles").select("*").eq("id", user.id).maybeSingle()
  if (error) throw error
  return { supabase, user, profile }
})

/** So'rov xatosini "ma'lumot yo'q" deb ko'rsatmaslik uchun. */
export function unwrap<T>(result: { data: T; error: null } | { data: null; error: { message: string } }): T {
  if (result.error) throw new Error(result.error.message)
  return result.data as T
}

/** Supabase bir so'rovda cheklangan qator qaytaradi (odatda 1000); hammasini bo'laklab oladi. */
export async function fetchAll<T>(
  page: (from: number, to: number) => PromiseLike<{ data: T[]; error: null } | { data: null; error: { message: string } }>,
): Promise<T[]> {
  const SIZE = 500
  const rows: T[] = []
  for (;;) {
    const part = unwrap(await page(rows.length, rows.length + SIZE - 1))
    rows.push(...part)
    if (part.length < SIZE) return rows
  }
}
