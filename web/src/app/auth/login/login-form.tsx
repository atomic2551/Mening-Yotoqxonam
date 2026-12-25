"use client"

import Link from "next/link"
import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"
import { safeRedirectPath } from "@/lib/safe-redirect"

export function LoginForm({ next }: { next: string | null }) {
  const { run, error, pending } = useAction()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    run(
      (db) => db.auth.signInWithPassword({ email: String(form.get("email")).trim(), password: String(form.get("password")) }),
      () => safeRedirectPath(next),
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field id="email" label="Email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field id="password" label="Parol">
        <Input id="password" name="password" type="password" autoComplete="current-password" required />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" disabled={pending}>{pending ? "Kirilmoqda..." : "Kirish"}</Button>
      <Link href="/auth/forgot-password" className="text-center text-sm text-primary hover:underline">Parolni unutdim</Link>
    </form>
  )
}
