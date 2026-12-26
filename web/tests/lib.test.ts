import { readdirSync, readFileSync } from "node:fs"
import { join } from "node:path"
import { describe, expect, it } from "vitest"
import { errorMessage } from "@/lib/errors"
import { safeRedirectPath } from "@/lib/safe-redirect"
import { formatSum, formatUzDate, formatUzDateTime, normalizePhone, todayInTashkent } from "@/lib/utils"
import { isDate, isUuid, parseRoomNumbers, profileSearch, searchTerm, toCsv } from "@/lib/validate"

describe("safeRedirectPath", () => {
  it("ichki manzilni saqlaydi", () => expect(safeRedirectPath("/apply?dormitoryId=1")).toBe("/apply?dormitoryId=1"))
  it.each([null, "", "@evil.example", ".evil.example", "//evil.example", "/\\evil.example", "/\t/evil.example", "https://evil.example", "javascript:alert(1)", "/.//evil.example", "/a/..//evil.example", "/%2F/../..//evil.example", "/./\\evil.example"])(
    "begona manzilga olib chiqmaydi: %j", (next) => expect(safeRedirectPath(next)).toBe("/dashboard"))
})

describe("sana va raqamlar", () => {
  it("Toshkent vaqti bilan hisoblaydi", () => {
    expect(todayInTashkent(new Date("2026-12-24T19:30:00Z"))).toBe("2026-12-25")
    expect(formatUzDateTime("2026-12-24T19:30:00Z")).toBe("25 dek 2026, 00:30")
    expect(formatUzDate("2026-01-05")).toBe("5 yan 2026")
  })
  it("so'm va telefon", () => {
    expect([formatSum(500), formatSum(1250000)]).toEqual(["500", "1 250 000"])
    expect([normalizePhone("90 123-45-67"), normalizePhone("+998 90 123 45 67"), normalizePhone("")]).toEqual(["+998901234567", "+998901234567", ""])
  })
})

describe("kiritilgan qiymatlar", () => {
  it("uuid va sana", () => {
    expect([isUuid("x"), isUuid(undefined), isUuid("00000000-0000-0000-0000-000000000001")]).toEqual([false, false, true])
    expect([isDate("2026-02-30"), isDate("2026-13-01"), isDate("2026-02-28")]).toEqual([false, false, true])
  })
  it("qidiruv filtrni buzmaydi", () => {
    expect(searchTerm('ali",role.eq.admin)%')).toBe("alirole.eq.admin")
    expect(searchTerm("ali_v@x.test")).toBe("ali_v@x.test")
  })
  it("o' harfi va telefonni qanday yozilsa ham topadi", () => {
    for (const name of ["Yo'ldosh", "Yo‘ldosh", "Yoʻldosh", "Yo`ldosh"]) expect(profileSearch(searchTerm(name))).toContain('full_name.ilike."%Yo_ldosh%"')
    expect(profileSearch("90 123-45")).toContain('phone.ilike."%9012345%"')
    expect(profileSearch("ali")).not.toContain("phone")
  })
  it("xona raqamlari", () => {
    expect(parseRoomNumbers("101-103, 201")).toEqual(["101", "102", "103", "201"])
    expect(parseRoomNumbers("A08-A10")).toEqual(["A08", "A09", "A10"])
    expect([parseRoomNumbers("110-101"), parseRoomNumbers("1-9999"), parseRoomNumbers(" , ")]).toEqual([null, null, null])
  })
  it("CSV formulani ishga tushirmaydi", () => expect(toCsv([["=1+1", 'a;"b"', null, 5]])).toBe('\uFEFF\'=1+1;"a;""b""";;5'))
})

it("bazadagi har bir xato kodi tarjima qilingan", () => {
  const dir = join(__dirname, "../../supabase/migrations")
  const sql = readdirSync(dir).map((f) => readFileSync(join(dir, f), "utf8")).join("\n")
  // Bular faqat Android ilovada yoki ichki tekshiruvda uchraydi.
  const androidOnly = ["NOT_RESIDENT", "OUTSIDE_WINDOW", "MOCK_LOCATION", "INVALID_LOCATION", "LOW_ACCURACY", "INVALID_ROLE",
    "INVALID_CATEGORY", "BODY_REQUIRED", "BODY_TOO_LONG", "TOO_MANY_REQUESTS", "INVALID_STATUS",
    "NOT_ALLOWED", "NOT_ON_FLOOR", "PAYMENT_NOT_FOUND", "DUTY_CLOSED", "INVALID_PHOTO", "PHOTO_NOT_FOUND", "INVALID_SCORE", "INVALID_AUDIENCE"]
  const codes = [...new Set([...sql.matchAll(/raise exception '([A-Z_]+)'/g)].map((m) => m[1]))].filter((c) => !androidOnly.includes(c))
  expect(codes.length).toBeGreaterThan(10)
  expect(codes.filter((c) => errorMessage({ message: c }) === errorMessage(null))).toEqual([])
})
