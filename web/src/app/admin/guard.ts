import { notFound } from "next/navigation"
import { getSession } from "@/lib/auth"

/** Layout sahifadan alohida render bo'ladi, shuning uchun har sahifa o'zi ham tekshiradi. */
export async function requireAdmin() {
  const { supabase, user, profile } = await getSession()
  if (!user || profile?.role !== "admin") notFound()
  return { supabase, user }
}
