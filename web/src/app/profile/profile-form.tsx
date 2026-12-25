"use client"

import { useState } from "react"
import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { useAction } from "@/components/use-action"
import { normalizePhone } from "@/lib/utils"

export function ProfileForm(props: { userId: string; fullName: string; phone: string; gender: string }) {
  const { run, error, setError, pending } = useAction()
  const [saved, setSaved] = useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaved(false)
    const form = new FormData(e.currentTarget)
    const phone = normalizePhone(String(form.get("phone")))
    if (!/^\+\d{9,15}$/.test(phone)) return setError("Telefon raqamini to'liq kiriting, masalan 90 123 45 67.")
    run(
      (db) =>
        db
          .from("profiles")
          .update({ full_name: String(form.get("fullName")).trim(), phone, gender: String(form.get("gender")) })
          .eq("id", props.userId)
          .select("id")
          .single(),
      () => setSaved(true),
    )
  }

  return (
    <form onSubmit={onSubmit} className="flex flex-col gap-4">
      <Field id="fullName" label="Ism familiya">
        <Input id="fullName" name="fullName" autoComplete="name" defaultValue={props.fullName} maxLength={120} pattern=".*\S.*" required />
      </Field>
      <Field id="phone" label="Telefon">
        <Input id="phone" name="phone" type="tel" autoComplete="tel" defaultValue={props.phone} placeholder="90 123 45 67" required />
      </Field>
      <Field id="gender" label="Jins" hint="Erkaklar va ayollar yotoqxonalarini ajratish uchun.">
        <Select id="gender" name="gender" defaultValue={props.gender} required>
          <option value="">Tanlang</option>
          <option value="male">Erkak</option>
          <option value="female">Ayol</option>
        </Select>
      </Field>
      <FormError>{error}</FormError>
      {saved && !error && <p role="status" className="text-sm text-success">Saqlandi.</p>}
      <Button type="submit" disabled={pending}>{pending ? "Saqlanmoqda..." : "Saqlash"}</Button>
    </form>
  )
}
