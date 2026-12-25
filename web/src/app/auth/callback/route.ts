import { type NextRequest } from "next/server"
import { safeRedirectPath } from "@/lib/safe-redirect"
import { createClient } from "@/lib/supabase/server"

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams
  const code = params.get("code")
  let path = "/auth/error"

  if (code) {
    const supabase = await createClient()
    const { error } = await supabase.auth.exchangeCodeForSession(code)
    if (!error) path = safeRedirectPath(params.get("next"))
  }

  // Nisbiy manzil: proksi ortidagi serverda request.url ichki xostni ko'rsatishi mumkin.
  return new Response(null, { status: 303, headers: { Location: path } })
}
