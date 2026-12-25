import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

const TIME_ZONE = "Asia/Tashkent"
const MONTHS = ["yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek"]

function parts(date: Date) {
  const p = new Intl.DateTimeFormat("en-CA", {
    timeZone: TIME_ZONE, year: "numeric", month: "2-digit", day: "2-digit",
    hour: "2-digit", minute: "2-digit", hourCycle: "h23",
  }).formatToParts(date)
  return Object.fromEntries(p.map((x) => [x.type, x.value]))
}

/** Toshkent vaqti bo'yicha bugungi sana (YYYY-MM-DD). */
export function todayInTashkent(now = new Date()) {
  const p = parts(now)
  return `${p.year}-${p.month}-${p.day}`
}

// Oy nomlari qo'lda: "uz-UZ" lokali server va brauzerda har xil natija beradi.
export function formatUzDate(iso: string) {
  const [y, m, d] = (iso.length === 10 ? iso : todayInTashkent(new Date(iso))).split("-")
  return `${Number(d)} ${MONTHS[Number(m) - 1]} ${y}`
}

export function formatUzDateTime(iso: string) {
  const p = parts(new Date(iso))
  return `${formatUzDate(iso)}, ${p.hour}:${p.minute}`
}

export function formatSum(value: number) {
  return String(value).replace(/\B(?=(\d{3})+$)/g, " ")
}

export function normalizePhone(raw: string) {
  const digits = raw.replace(/[^\d]/g, "")
  if (digits.length === 9) return `+998${digits}`
  return digits ? `+${digits}` : ""
}
