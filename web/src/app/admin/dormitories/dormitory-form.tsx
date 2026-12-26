"use client"

import { useState } from "react"
import { Field, FormError } from "@/components/form"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { useAction } from "@/components/use-action"
import type { Tables } from "@/lib/database.types"

export function DormitoryForm({ dormitory: d }: { dormitory?: Tables<"dormitories"> }) {
  const { run, error, setError, pending } = useAction()
  const [saved, setSaved] = useState(false)

  function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault()
    setSaved(false)
    const form = new FormData(e.currentTarget)
    const text = (k: string) => String(form.get(k) ?? "").trim()
    const number = (k: string) => (text(k) === "" ? null : Number(text(k)))
    const values = {
      name: text("name"), university: text("university") || null, address: text("address") || null,
      description: text("description") || null, image_url: text("image_url") || null,
      latitude: Number(text("latitude")), longitude: Number(text("longitude")), geofence_radius_m: Number(text("radius")),
      checkin_start: text("checkin_start"), checkin_end: text("checkin_end"),
      price_min: number("price_min"), price_max: number("price_max"), gender: text("gender"),
      amenities: text("amenities").split(",").map((s) => s.trim()).filter(Boolean),
      is_active: form.get("is_active") === "on",
    }
    if (values.price_min != null && values.price_max != null && values.price_min > values.price_max) {
      return setError("Eng past narx eng yuqorisidan katta bo'lmasligi kerak.")
    }
    if (values.checkin_start >= values.checkin_end) return setError("Davomat tugash vaqti boshlanishidan keyin bo'lishi kerak.")
    if (values.image_url && !values.image_url.startsWith("https://")) return setError("Rasm havolasi https:// bilan boshlanishi kerak.")

    let createdId: string | undefined
    run(
      async (db) => {
        if (d) return db.from("dormitories").update(values).eq("id", d.id)
        const { data, error } = await db.from("dormitories").insert(values).select("id").single()
        createdId = data?.id
        return { error }
      },
      () => (createdId ? `/admin/dormitories/${createdId}` : setSaved(true)),
    )
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-4 p-5 sm:grid-cols-2">
      <Field id="name" label="Nomi"><Input id="name" name="name" defaultValue={d?.name} maxLength={150} required /></Field>
      <Field id="university" label="Universitet"><Input id="university" name="university" defaultValue={d?.university ?? ""} /></Field>
      <div className="sm:col-span-2"><Field id="address" label="Manzil"><Input id="address" name="address" defaultValue={d?.address ?? ""} /></Field></div>
      <div className="sm:col-span-2"><Field id="description" label="Tavsif"><Textarea id="description" name="description" defaultValue={d?.description ?? ""} /></Field></div>
      <Field id="latitude" label="Kenglik (latitude)" hint="Xaritada bino markazini bosib, koordinatasini ko'chiring.">
        <Input id="latitude" name="latitude" type="number" step="any" min={-90} max={90} defaultValue={d?.latitude} required />
      </Field>
      <Field id="longitude" label="Uzunlik (longitude)">
        <Input id="longitude" name="longitude" type="number" step="any" min={-180} max={180} defaultValue={d?.longitude} required />
      </Field>
      <Field id="radius" label="Davomat radiusi, metr" hint="GPS xatosi uchun kamida 100 m tavsiya qilinadi.">
        <Input id="radius" name="radius" type="number" min={20} max={2000} defaultValue={d?.geofence_radius_m ?? 150} required />
      </Field>
      <Field id="gender" label="Kimlar uchun">
        <Select id="gender" name="gender" defaultValue={d?.gender ?? "mixed"}>
          <option value="mixed">Aralash</option><option value="male">Erkaklar</option><option value="female">Ayollar</option>
        </Select>
      </Field>
      <Field id="checkin_start" label="Davomat boshlanishi"><Input id="checkin_start" name="checkin_start" type="time" defaultValue={d?.checkin_start.slice(0, 5) ?? "20:00"} required /></Field>
      <Field id="checkin_end" label="Davomat tugashi"><Input id="checkin_end" name="checkin_end" type="time" defaultValue={d?.checkin_end.slice(0, 5) ?? "23:59"} required /></Field>
      <Field id="price_min" label="Eng past narx, so'm/oy"><Input id="price_min" name="price_min" type="number" min={0} step={1} defaultValue={d?.price_min ?? ""} /></Field>
      <Field id="price_max" label="Eng yuqori narx, so'm/oy"><Input id="price_max" name="price_max" type="number" min={0} step={1} defaultValue={d?.price_max ?? ""} /></Field>
      <Field id="amenities" label="Sharoitlar" hint="Vergul bilan ajrating: Wi-Fi, Oshxona">
        <Input id="amenities" name="amenities" defaultValue={Array.isArray(d?.amenities) ? d.amenities.join(", ") : ""} />
      </Field>
      <Field id="image_url" label="Rasm havolasi"><Input id="image_url" name="image_url" type="url" defaultValue={d?.image_url ?? ""} placeholder="https://" /></Field>
      <label className="flex items-center gap-2 text-sm sm:col-span-2">
        <input name="is_active" type="checkbox" defaultChecked={d?.is_active ?? true} className="h-4 w-4" /> Saytda ko&apos;rinsin va ariza qabul qilsin
      </label>
      <div className="flex flex-col items-start gap-3 sm:col-span-2">
        <FormError>{error}</FormError>
        {saved && !error && <p role="status" className="text-sm text-success">Saqlandi.</p>}
        <Button type="submit" disabled={pending}>{pending ? "Saqlanmoqda..." : "Saqlash"}</Button>
      </div>
    </form>
  )
}
