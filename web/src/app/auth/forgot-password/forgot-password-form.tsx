"use client"

import { useState } from "react"
import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"

export function ForgotPasswordForm() {
  const { run, error, pending } = useAction()
  const [sent, setSent] = useState(false)

  if (sent) {
    return <p role="status" className="text-sm">Agar bu email bilan hisob bo&apos;lsa, havola yuborildi. Uni shu brauzerda oching.</p>
  }

  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const email = String(new FormData(e.currentTarget).get("email")).trim()
        run(
          (db) => db.auth.resetPasswordForEmail(email, { redirectTo: `${window.location.origin}/auth/callback?next=/auth/update-password` }),
          () => setSent(true),
        )
      }}
    >
      <Field id="email" label="Email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" disabled={pending}>{pending ? "Yuborilmoqda..." : "Havola yuborish"}</Button>
    </form>
  )
}
