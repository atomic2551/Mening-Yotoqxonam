import { expect, test, type Page } from "@playwright/test"
import { createClient } from "@supabase/supabase-js"

const URL = process.env.SUPABASE_URL ?? "http://127.0.0.1:54321"
const MAILPIT = process.env.MAILPIT_URL ?? "http://127.0.0.1:54324"
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY
const ANON_KEY = process.env.SUPABASE_ANON_KEY
if (!SERVICE_KEY || !ANON_KEY) throw new Error("SUPABASE_SERVICE_ROLE_KEY va SUPABASE_ANON_KEY kerak")
if (!/^http:\/\/(127\.0\.0\.1|localhost):/.test(URL)) throw new Error("E2E faqat lokal Supabase bilan ishlaydi")

const service = createClient(URL, SERVICE_KEY, { auth: { persistSession: false } })
const run = Date.now().toString(36) + Math.random().toString(36).slice(2, 6)
const PASSWORD = `e2e-${run}-parol`
const adminEmail = `admin-${run}@example.test`
const aliEmail = `ali-${run}@example.test`
const dormName = `E2E yotoqxona ${run}`

async function emailLink(to: string, notBefore: number) {
  let link: string | undefined
  await expect.poll(async () => {
    const list = await (await fetch(`${MAILPIT}/api/v1/search?query=${encodeURIComponent(`to:${to}`)}`)).json()
    const mail = list.messages?.find((m: { Created: string }) => Date.parse(m.Created) >= notBefore)
    if (!mail) return false
    const { HTML } = await (await fetch(`${MAILPIT}/api/v1/message/${mail.ID}`)).json()
    link = HTML.match(/href="([^"]+verify[^"]+)"/)?.[1].replaceAll("&amp;", "&")
    return Boolean(link)
  }).toBe(true)
  return link!
}

async function login(page: Page, email: string, password = PASSWORD) {
  await page.goto("/auth/login")
  await page.getByLabel("Email").fill(email)
  await page.getByLabel("Parol").fill(password)
  await page.getByRole("button", { name: "Kirish" }).click()
  await expect(page.getByRole("heading", { name: /^Salom/ })).toBeVisible()
}

test.beforeAll(async () => {
  const { data, error } = await service.auth.admin.createUser({
    email: adminEmail, password: PASSWORD, email_confirm: true, user_metadata: { full_name: "E2E Admin" },
  })
  if (error) throw error
  const res = await service.from("profiles").update({ role: "admin" }).eq("id", data.user.id)
  if (res.error) throw res.error
})

test.afterAll(async () => {
  const users = await service.from("profiles").select("id").like("email", `%-${run}@example.test`)
  for (const u of users.data ?? []) await service.auth.admin.deleteUser(u.id)
  await service.from("dormitories").delete().like("name", `%${run}`)
})

test("talaba ro'yxatdan o'tib, joylashadi va davomat belgilaydi", async ({ browser }) => {
  const admin = await (await browser.newContext()).newPage()
  const ali = await (await browser.newContext()).newPage()
  for (const p of [admin, ali]) {
    p.on("dialog", (d) => d.accept())
    p.on("pageerror", (e) => { throw e })
  }

  await test.step("admin yotoqxona va xonalar qo'shadi", async () => {
    await login(admin, adminEmail)
    await admin.goto("/admin/dormitories/new")
    await admin.getByLabel("Nomi").fill(dormName)
    await admin.getByLabel("Kenglik").fill("38.86")
    await admin.getByLabel("Uzunlik").fill("65.78")
    await admin.getByLabel("Davomat boshlanishi").fill("00:00")
    await admin.getByRole("button", { name: "Saqlash" }).click()
    await expect(admin.getByRole("heading", { name: "Xonalar" })).toBeVisible()
    await admin.getByLabel("Xona raqamlari").fill("101-102")
    await admin.getByLabel("Sig'im", { exact: true }).first().fill("1")
    await admin.getByRole("button", { name: "Qo'shish" }).click()
    await expect(admin.getByText("2/2 bo'sh")).toBeVisible()
  })

  await test.step("talaba ro'yxatdan o'tadi va emailini tasdiqlaydi", async () => {
    const since = Date.now() - 1000
    await ali.goto("/auth/sign-up")
    await ali.getByLabel("Ism familiya").fill("Yo‘ldosh Valiyev")
    await ali.getByLabel("Email").fill(aliEmail)
    await ali.getByLabel("Parol").fill(PASSWORD)
    await ali.getByRole("button", { name: "Hisob yaratish" }).click()
    await expect(ali.getByRole("heading", { name: "Emailingizni tekshiring" })).toBeVisible()
    await ali.goto(await emailLink(aliEmail, since))
    await expect(ali).toHaveURL(/\/profile$/)
  })

  await test.step("profil to'lmaguncha ariza yopiq", async () => {
    await ali.goto("/dormitories")
    await ali.getByRole("link", { name: new RegExp(dormName) }).click()
    await ali.getByRole("link", { name: "Ariza berish" }).click()
    await ali.getByRole("link", { name: "Profilni to'ldirish" }).click()
    await ali.getByLabel("Telefon").fill("90 123 45 67")
    await ali.getByLabel("Jins").selectOption("male")
    await ali.getByRole("button", { name: "Saqlash" }).click()
    await expect(ali.getByRole("status")).toHaveText("Saqlandi.")
  })

  await test.step("talaba ariza yuboradi", async () => {
    await ali.goto("/dormitories")
    await ali.getByRole("link", { name: new RegExp(dormName) }).click()
    await ali.getByRole("link", { name: "Ariza berish" }).click()
    await ali.getByLabel(/^Xona/).selectOption({ index: 1 })
    await ali.getByRole("button", { name: "Ariza yuborish" }).click()
    await expect(ali.getByText("Ko'rib chiqilmoqda")).toBeVisible()
  })

  await test.step("talaba boshqaruvga kira olmaydi", async () => {
    await ali.goto("/admin/residents")
    await expect(ali.getByRole("heading", { name: "Ruxsat yo'q" })).toBeVisible()
    await expect(ali.getByPlaceholder("Ism, email yoki telefon")).toHaveCount(0)
  })

  await test.step("admin sababsiz rad eta olmaydi, tasdiqlaydi", async () => {
    await admin.goto("/admin/applications")
    await admin.getByLabel("Qidirish").fill(aliEmail)
    await admin.getByRole("button", { name: "Qidirish" }).click()
    await expect(admin.getByText("1 ta", { exact: true })).toBeVisible()
    const card = admin.getByRole("listitem").filter({ hasText: aliEmail })
    await card.getByRole("button", { name: "Rad etish" }).click()
    await expect(card.getByRole("alert")).toHaveText("Rad etish sababini yozing.")
    await card.getByRole("button", { name: "Tasdiqlash" }).click()
    await expect(card).toHaveCount(0)
    // Ism ‘ bilan yozilgan, admin esa ' bilan qidiradi.
    await admin.goto(`/admin/residents?q=${encodeURIComponent("yo'ldosh")}`)
    await expect(admin.getByText(`${dormName}, 101-xona`)).toBeVisible()
  })

  await test.step("davomat API orqali belgilanadi va hisobotda ko'rinadi", async () => {
    const mobile = createClient(URL, ANON_KEY, { auth: { persistSession: false } })
    expect((await mobile.auth.signInWithPassword({ email: aliEmail, password: PASSWORD })).error).toBeNull()
    const { data, error } = await mobile.rpc("check_in", { p_latitude: 38.8601, p_longitude: 65.78, p_accuracy_m: 12 })
    expect(error).toBeNull()
    expect(data).toMatchObject({ is_inside: true, distance_m: 11 })
    await ali.goto("/dashboard")
    await expect(ali.getByText(`${dormName}, 101-xona`).first()).toBeVisible()
    await expect(ali.getByText("Bor", { exact: true }).first()).toBeVisible()
    await admin.goto("/admin/attendance")
    await admin.getByLabel("Yotoqxona").selectOption({ label: dormName })
    await admin.getByRole("button", { name: "Ko'rsatish" }).click()
    await expect(admin.getByRole("row", { name: /Yo‘ldosh Valiyev.*Bor.*11 m/ })).toBeVisible()
    const download = admin.waitForEvent("download")
    await admin.getByRole("button", { name: "Excel uchun yuklash" }).click()
    expect((await download).suggestedFilename()).toMatch(/^davomat-.*\.csv$/)
  })

  await test.step("yashovchi so'rovi adminga yetib boradi va javob oladi", async () => {
    const mobile = createClient(URL, ANON_KEY, { auth: { persistSession: false } })
    expect((await mobile.auth.signInWithPassword({ email: aliEmail, password: PASSWORD })).error).toBeNull()
    expect((await mobile.rpc("submit_request", { p_category: "repair", p_body: "Jo'mrak oqyapti" })).error).toBeNull()
    await admin.goto(`/admin/requests?q=${aliEmail}`)
    const card = admin.getByRole("listitem").filter({ hasText: "Jo'mrak oqyapti" })
    await expect(card).toContainText(`Ta'mirlash: ${dormName}, 101-xona`)
    await card.getByRole("button", { name: "Rad etish" }).click()
    await expect(card.getByRole("alert")).toHaveText("Rad etish sababini yozing.")
    await card.getByLabel("Talabaga javob").fill("Usta bugun keladi")
    await card.getByRole("button", { name: "Bajarildi" }).click()
    await expect(card).toHaveCount(0)
    expect((await mobile.from("requests").select("status, admin_note")).data).toEqual([{ status: "done", admin_note: "Usta bugun keladi" }])
  })

  await test.step("ko'chirish va chiqarish", async () => {
    await admin.goto(`/admin/residents?q=${aliEmail}`)
    await admin.getByLabel(/boshqa xonaga/).selectOption({ label: "102-xona" })
    await expect(admin.getByText(`${dormName}, 102-xona`)).toBeVisible()
    await admin.getByRole("button", { name: "Chiqarish" }).click()
    await expect(admin.getByText("Hech kim topilmadi.")).toBeVisible()
  })

  await test.step("parolni email orqali tiklash", async () => {
    await ali.getByRole("button", { name: "Chiqish" }).click()
    await expect(ali.getByRole("link", { name: "Kirish" })).toBeVisible()
    const since = Date.now() - 1000
    await ali.goto("/auth/forgot-password")
    await ali.getByLabel("Email").fill(aliEmail)
    await ali.getByRole("button", { name: "Havola yuborish" }).click()
    await expect(ali.getByRole("status")).toBeVisible()
    await ali.goto(await emailLink(aliEmail, since))
    await ali.getByLabel("Yangi parol").fill(`${PASSWORD}-2`)
    await ali.getByRole("button", { name: "Saqlash" }).click()
    await expect(ali.getByRole("heading", { name: /^Salom/ })).toBeVisible()
  })
})

test("himoyalangan sahifa kirgandan keyin o'sha manzilga qaytaradi", async ({ page }) => {
  await page.goto("/admin/team")
  await expect(page).toHaveURL(/\/auth\/login\?next=%2Fadmin%2Fteam$/)
  await page.getByLabel("Email").fill(adminEmail)
  await page.getByLabel("Parol").fill("xato-parol")
  await page.getByRole("button", { name: "Kirish" }).click()
  await expect(page.locator("form").getByRole("alert")).toHaveText("Email yoki parol noto'g'ri.")
  await page.getByLabel("Parol").fill(PASSWORD)
  await page.getByRole("button", { name: "Kirish" }).click()
  await expect(page).toHaveURL(/\/admin\/team$/)
  await expect(page.getByText(adminEmail)).toBeVisible()
})

test("oxirgi joyga bir vaqtda ikki kishi joylashib qolmaydi", async () => {
  const signIn = async (email: string) => {
    const db = createClient(URL, ANON_KEY!, { auth: { persistSession: false } })
    const { error } = await db.auth.signInWithPassword({ email, password: PASSWORD })
    if (error) throw error
    return db
  }
  const dorm = await service.from("dormitories")
    .insert({ name: `Poyga ${run}`, latitude: 1, longitude: 1 }).select("id").single()
  if (dorm.error) throw dorm.error
  const room = await service.from("rooms")
    .insert({ dormitory_id: dorm.data.id, room_number: "1", capacity: 1 }).select("id").single()
  if (room.error) throw room.error

  const applications: string[] = []
  for (const n of [1, 2, 3]) {
    const email = `poyga${n}-${run}@example.test`
    const user = await service.auth.admin.createUser({ email, password: PASSWORD, email_confirm: true, user_metadata: { full_name: `Poyga ${n}` } })
    if (user.error) throw user.error
    await service.from("profiles").update({ phone: "+998901234567", gender: "male" }).eq("id", user.data.user.id)
    const student = await signIn(email)
    // Tugma ikki marta bosilgandek: ikkita bir xil so'rov, faqat bittasi o'tadi.
    const sent = await Promise.all([1, 2].map(() => student.rpc("submit_application", { p_dormitory_id: dorm.data.id })))
    expect(sent.map((r) => r.error?.message ?? "ok").sort()).toEqual(["ALREADY_PENDING", "ok"])
    applications.push(sent.find((r) => !r.error)!.data)
  }

  const admin = await signIn(adminEmail)
  const results = await Promise.all(
    applications.map((id) => admin.rpc("approve_application", { p_application_id: id, p_room_id: room.data.id })),
  )
  expect(results.map((r) => r.error?.message ?? "ok").sort()).toEqual(["ROOM_FULL", "ROOM_FULL", "ok"])
  expect((await service.from("rooms").select("occupied").eq("id", room.data.id).single()).data).toEqual({ occupied: 1 })
})
