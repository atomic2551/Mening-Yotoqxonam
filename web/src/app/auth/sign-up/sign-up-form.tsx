"use client"

import Link from "next/link"
import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"

export function SignUpForm() {
  const { run, error, pending } = useAction()

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    const form = new FormData(e.currentTarget)
    let signedIn = false
    run(
      async (db) => {
        const { data, error } = await db.auth.signUp({
          email: String(form.get("email")).trim(),
          password: String(form.get("password")),
          options: {
            emailRedirectTo: `${window.location.origin}/auth/callback?next=/profile`,
            data: { full_name: String(form.get("fullName")).trim() },
          },
        })
        signedIn = Boolean(data.session)
        return { error }
      },
      () => (signedIn ? "/profile" : "/auth/sign-up-success"),
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field id="fullName" label="Ism familiya">
        <Input id="fullName" name="fullName" autoComplete="name" maxLength={120} required />
      </Field>
      <Field id="email" label="Email">
        <Input id="email" name="email" type="email" autoComplete="email" required />
      </Field>
      <Field id="password" label="Parol" hint="Kamida 8 ta belgi.">
        <Input id="password" name="password" type="password" autoComplete="new-password" minLength={8} required />
      </Field>
      <FormError>{error}</FormError>
      <Button type="submit" disabled={pending}>{pending ? "Yaratilmoqda..." : "Hisob yaratish"}</Button>
      <p className="text-center text-xs text-muted-foreground">
        Qaysi ma&apos;lumotlar saqlanishini <Link href="/privacy" className="underline">maxfiylik sahifasida</Link> ko&apos;ring.
      </p>
    </form>
  )
}
