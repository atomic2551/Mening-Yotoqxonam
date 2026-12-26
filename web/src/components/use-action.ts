"use client"

import { useState, useTransition } from "react"
import { useRouter } from "next/navigation"
import { createClient } from "@/lib/supabase/client"
import { errorMessage } from "@/lib/errors"

type Client = ReturnType<typeof createClient>
type Result = PromiseLike<{ error: { message: string; code?: string } | null }>

/**
 * Bazaga yozadigan amal: yuklanish holati va tarjima qilingan xato.
 * onSuccess yo'l qaytarsa, o'sha sahifaga o'tiladi, aks holda joriy sahifa yangilanadi.
 * Ikkalasini birga chaqirmang: push va refresh bir-birini to'xtatib qo'yadi.
 */
export function useAction() {
  const router = useRouter()
  const [busy, setBusy] = useState(false)
  const [refreshing, startTransition] = useTransition()
  const [error, setError] = useState<string | null>(null)

  async function run(action: (db: Client) => Result, onSuccess?: () => string | void) {
    setBusy(true)
    setError(null)
    try {
      const { error } = await action(createClient())
      if (error) {
        setError(errorMessage(error))
        return
      }
      const path = onSuccess?.()
      startTransition(() => (path ? router.push(path) : router.refresh()))
    } catch {
      setError(errorMessage(null))
    } finally {
      setBusy(false)
    }
  }

  return { run, error, setError, pending: busy || refreshing }
}
