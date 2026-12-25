export function isUuid(value: unknown): value is string {
  return typeof value === "string" && /^[0-9a-f]{8}(-[0-9a-f]{4}){3}-[0-9a-f]{12}$/i.test(value)
}

export function isDate(value: unknown): value is string {
  return typeof value === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value) &&
    !Number.isNaN(Date.parse(value)) && new Date(value).toISOString().startsWith(value)
}

/** Qidiruv maydonidagi matn; PostgREST filtrini buzadigan belgilar olib tashlanadi. */
export function searchTerm(value: unknown) {
  return typeof value === "string" ? value.replace(/[^\p{L}\p{N}@.+\-_'‘’ʻʼ` ]/gu, "").trim().slice(0, 60) : ""
}

/** Ism, email yoki telefon bo'yicha PostgREST "or" filtri. */
export function profileSearch(term: string) {
  // O' harfi har xil tutuq belgisi bilan yoziladi; "_" istalgan bitta belgiga mos keladi.
  const text = term.replace(/['‘’ʻʼ`]/g, "_")
  const digits = term.replace(/\D/g, "")
  const filters = [`full_name.ilike."%${text}%"`, `email.ilike."%${text}%"`]
  if (digits.length >= 3) filters.push(`phone.ilike."%${digits}%"`)
  return filters.join(",")
}

/** "101-105, 201" -> ["101", ..., "105", "201"]; noto'g'ri bo'lsa null. */
export function parseRoomNumbers(input: string): string[] | null {
  const result = new Set<string>()
  for (const part of input.split(",").map((s) => s.trim()).filter(Boolean)) {
    const range = part.match(/^([^\d]*)(\d+)\s*-\s*\1?(\d+)$/)
    if (range) {
      const [from, to] = [Number(range[2]), Number(range[3])]
      if (to < from || to - from >= 200) return null
      for (let n = from; n <= to; n++) result.add(range[1] + String(n).padStart(range[2].length, "0"))
    } else {
      if (part.length > 20) return null
      result.add(part)
    }
  }
  return result.size > 0 && result.size <= 200 ? [...result] : null
}

/** Excel formulasi sifatida ishga tushib ketmaydigan CSV (ajratgich ";"). */
export function toCsv(rows: (string | number | null)[][]) {
  const cell = (v: string | number | null) => {
    let s = v == null ? "" : String(v)
    if (/^[=+\-@\t\r]/.test(s)) s = `'${s}`
    return /[";\n\r]/.test(s) ? `"${s.replaceAll('"', '""')}"` : s
  }
  return "\uFEFF" + rows.map((r) => r.map(cell).join(";")).join("\r\n")
}
