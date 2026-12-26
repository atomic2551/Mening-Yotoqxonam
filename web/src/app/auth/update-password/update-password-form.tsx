"use client"

import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"

export function UpdatePasswordForm() {
  const { run, error, pending } = useAction()
  return (
    <form
      className="flex flex-col gap-4"
      onSubmit={(e) => {
        e.preventDefault()
        const password = String(new FormData(e.currentTarget).get("password"))
        run((db) => db.auth.updateUser({ password }), () => "/dashboard")
      }}
    >
      <Field id="password" label="Yangi parol" hint="Kamida 8 ta belgi.">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" disabled={pending}>{pending ? "Saqlanmoqda..." : "Saqlash"}</Button>
    </form>
  )
}
