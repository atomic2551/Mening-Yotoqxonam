import { updateSession } from "@/lib/supabase/session"
import type { NextRequest } from "next/server"

export async function proxy(request: NextRequest) {
  return await updateSession(request)
}

export const config = {
  matcher: [
    {
      source: "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
      // Havolani oldindan yuklash login serveriga so'rov yubormasin. Bu himoyani zaiflashtirmaydi:
      // har bir sahifa foydalanuvchini o'zi ham tekshiradi, ma'lumotni esa baza qoidalari himoyalaydi.
      missing: [
        { type: "header", key: "next-router-prefetch" },
        { type: "header", key: "purpose", value: "prefetch" },
      ],
    },
  ],
}
