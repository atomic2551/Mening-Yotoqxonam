import Link from "next/link"

export const PAGE_SIZE = 25

export function pageNumber(value: unknown) {
  const n = Number(value)
  return Number.isInteger(n) && n > 0 && n < 100000 ? n : 1
}

export function Pager({ page, total, path, params }: { page: number; total: number; path: string; params: Record<string, string> }) {
  const last = Math.max(1, Math.ceil(total / PAGE_SIZE))
  if (last === 1) return null
  const href = (p: number) => `${path}?${new URLSearchParams({ ...params, page: String(p) })}`
  return (
    <nav aria-label="Sahifalar" className="flex items-center justify-between p-4 text-sm">
      {page > 1 ? <Link href={href(page - 1)} className="text-primary hover:underline">Oldingi</Link> : <span />}
      <span className="text-muted-foreground">{page}/{last}</span>
      {page < last ? <Link href={href(page + 1)} className="text-primary hover:underline">Keyingi</Link> : <span />}
    </nav>
  )
}
