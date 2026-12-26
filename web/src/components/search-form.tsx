import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"

/** Oddiy GET forma: natija havolasini saqlash yoki ulashish mumkin. */
export function SearchForm({ q, hidden = {} }: { q: string; hidden?: Record<string, string> }) {
  return (
    <form className="flex gap-2 border-b border-border p-4">
      {Object.entries(hidden).map(([name, value]) => <input key={name} type="hidden" name={name} value={value} />)}
      <Input key={q} name="q" type="search" aria-label="Qidirish" placeholder="Ism, email yoki telefon" defaultValue={q} className="max-w-sm" />
      <Button type="submit" variant="outline">Qidirish</Button>
    </form>
  )
}
