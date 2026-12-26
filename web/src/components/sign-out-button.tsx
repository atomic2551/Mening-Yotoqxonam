"use client"

import { useState } from "react"
import { LogOut } from "lucide-react"
import { createClient } from "@/lib/supabase/client"
import { Button } from "@/components/ui/button"

export function SignOutButton() {
  const [pending, setPending] = useState(false)

  async function signOut() {
    setPending(true)
    // "local": internet bo'lmasa ham shu qurilmadan chiqadi, boshqa qurilmalarga tegmaydi.
    await createClient().auth.signOut({ scope: "local" })
    // To'liq yuklash: umumiy kompyuterda oldingi sahifalar xotirada qolmasin.
    // eslint-disable-next-line @next/next/no-location-assign-relative-destination
    window.location.assign("/")
  }

  return (
    <Button variant="outline" size="sm" onClick={signOut} disabled={pending}>
      <LogOut className="h-4 w-4" aria-hidden />
      Chiqish
    </Button>
  )
}
