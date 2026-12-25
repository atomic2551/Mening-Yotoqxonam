"use client"

import { FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { useAction } from "@/components/use-action"

export function AddAdmin() {
  const { run, error, pending } = useAction()
  return (
    <form className="flex flex-col gap-2 border-b border-border p-5" onSubmit={(e) => {
      e.preventDefault()
      const form = e.currentTarget
      const email = String(new FormData(form).get("email")).trim()
      if (confirm(`${email} admin qilinsinmi? U barcha ma'lumotni ko'ra oladi.`)) {
        run((db) => db.rpc("set_role_by_email", { p_email: email, p_role: "admin" }), () => form.reset())
      }
    }}>
      <div className="flex gap-2">
        <Input name="email" type="email" aria-label="Yangi admin emaili" placeholder="Ro'yxatdan o'tgan xodim emaili" className="max-w-sm" required />
        <Button type="submit" disabled={pending}>Qo&apos;shish</Button>
      </div>
      <FormError>{error}</FormError>
    </form>
  )
}

export function RemoveAdmin({ email }: { email: string }) {
  const { run, error, pending } = useAction()
  return (
    <div>
      <Button size="sm" variant="outline" disabled={pending}
        onClick={() => confirm(`${email} adminlikdan olinsinmi?`) && run((db) => db.rpc("set_role_by_email", { p_email: email, p_role: "student" }))}>
        Huquqni olish
      </Button>
      <FormError>{error}</FormError>
    </div>
  )
}
