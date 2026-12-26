import { readFileSync, readdirSync } from "node:fs"
import { join } from "node:path"
import { PGlite } from "@electric-sql/pglite"
import { afterEach, beforeAll, beforeEach, describe, expect, it } from "vitest"

const MIGRATIONS = join(__dirname, "../../supabase/migrations")
const id = (n: number) => `00000000-0000-0000-0000-${String(n).padStart(12, "0")}`
const [ADMIN, ALI, VALI, LOLA] = [1, 2, 3, 4].map(id)
const [MIXED, FEMALE] = [11, 12].map(id)
const [ROOM, ROOM2, FROOM] = [21, 22, 23].map(id)

// Supabase muhitining kerakli qismi. Eski loyihalarda har bir yangi jadval anon va
// authenticated rollariga avtomatik ochiladi, yangilarida yo'q: ikkalasi ham sinaladi.
const supabaseStub = (openByDefault: boolean) => `
  create role anon; create role authenticated; create role service_role bypassrls;
  create schema auth;
  create table auth.users(id uuid primary key, email text, email_confirmed_at timestamptz, raw_user_meta_data jsonb default '{}');
  create function auth.uid() returns uuid language sql stable as $$ select nullif(current_setting('request.uid', true), '')::uuid $$;
  grant usage on schema auth to anon, authenticated;
  ${openByDefault ? `
  grant usage on schema public to anon, authenticated;
  alter default privileges in schema public grant all on tables to anon, authenticated;
  alter default privileges in schema public grant execute on functions to anon, authenticated;` : ""}`

let db: PGlite

async function migrate(target: PGlite, files = readdirSync(MIGRATIONS).sort()) {
  for (const f of files) await target.exec(readFileSync(join(MIGRATIONS, f), "utf8"))
}

async function as<T = Record<string, unknown>>(uid: string | null, sql: string, params: unknown[] = []) {
  await db.exec("begin")
  try {
    await db.exec(`set local role ${uid ? "authenticated" : "anon"}; set local request.uid = '${uid ?? ""}'`)
    const r = await db.query<T>(sql, params)
    await db.exec("commit")
    return r.rows
  } catch (e) {
    await db.exec("rollback")
    throw e
  }
}
const one = async <T = Record<string, unknown>>(sql: string) => (await db.query<T>(sql)).rows[0]
const apply = async (uid: string, dorm = MIXED, room: string | null = null) =>
  (await as<{ id: string }>(uid, "select submit_application($1, $2) as id", [dorm, room]))[0].id
const approve = async (app: string, room = ROOM) =>
  (await as<{ id: string }>(ADMIN, "select approve_application($1, $2) as id", [app, room]))[0].id
const checkIn = async (uid: string, lat = 38.86, lng = 65.78, acc = 10, mock = false) =>
  (await as<{ r: { is_inside: boolean; distance_m: number } }>(uid, "select check_in($1,$2,$3,$4) as r", [lat, lng, acc, mock]))[0].r

describe.each([["ochiq", true], ["yopiq", false]])("standart ruxsatlar %s", (_, openByDefault) => {
  // Migratsiyalar bir marta bajariladi, har test tayyor bazaning nusxasidan boshlanadi.
  let snapshot: File | Blob
  beforeAll(async () => {
    db = new PGlite()
    await db.exec(supabaseStub(openByDefault))
    await migrate(db)
    await db.exec(`
      insert into auth.users(id, email, email_confirmed_at, raw_user_meta_data) values
        ('${ADMIN}','admin@x.test',now(),'{"full_name":"Admin","role":"admin"}'), ('${ALI}','ali@x.test',now(),'{"full_name":"Ali","role":"admin"}'),
        ('${VALI}','vali@x.test',now(),'{"full_name":"Vali"}'), ('${LOLA}','lola@x.test',null,'{"full_name":"Lola"}');
      update profiles set phone = '+998901234567', gender = case when id = '${LOLA}' then 'female' else 'male' end;
      update profiles set role = 'admin' where id = '${ADMIN}';
      insert into dormitories(id, name, latitude, longitude, gender, checkin_start, checkin_end) values
        ('${MIXED}','A',38.86,65.78,'mixed','00:00','23:59'), ('${FEMALE}','B',38.90,65.80,'female','00:00','23:59');
      insert into rooms(id, dormitory_id, room_number, capacity, offline_occupied) values
        ('${ROOM}','${MIXED}','101',2,1), ('${ROOM2}','${MIXED}','102',2,0), ('${FROOM}','${FEMALE}','A1',3,0);`)
    snapshot = await db.dumpDataDir("none")
    await db.close()
  }, 60_000)

  beforeEach(async () => {
    db = new PGlite({ loadDataDir: snapshot })
    await db.waitReady
  }, 30_000)
  afterEach(() => db.close())

  describe("ruxsatlar", () => {
    it("ro'yxatdan o'tishda yuborilgan rol e'tiborga olinmaydi", async () => {
      expect(await one(`select role from profiles where id='${ALI}'`)).toEqual({ role: "student" })
    })
    it("talaba o'zini admin qila olmaydi", async () => {
      await expect(as(ALI, `update profiles set role='admin' where id='${ALI}'`)).rejects.toThrow(/permission denied/)
      await expect(as(ALI, "select set_role_by_email('vali@x.test','admin')")).rejects.toThrow("NOT_ADMIN")
    })
    it("talaba boshqalarning ma'lumotini ko'rmaydi", async () => {
      await approve(await apply(VALI))
      await checkIn(VALI)
      for (const t of ["applications", "residencies", "attendance", "requests"]) expect(await as(ALI, `select * from ${t}`)).toEqual([])
      expect(await as(ALI, "select id from profiles")).toEqual([{ id: ALI }])
      await expect(as(ALI, "select * from attendance_report($1, current_date)", [MIXED])).rejects.toThrow("NOT_ADMIN")
    })
    it.each([
      `insert into applications(user_id,dormitory_id,status) values('${ALI}','${MIXED}','approved')`,
      `update applications set status='approved'`,
      `insert into attendance(user_id,date,is_inside) values('${ALI}',current_date,true)`,
      `insert into residencies(user_id,dormitory_id,room_id,start_date) values('${ALI}','${MIXED}','${ROOM}',current_date)`,
      `delete from attendance`,
    ])("jadvalga to'g'ridan-to'g'ri yozib bo'lmaydi: %s", async (sql) => {
      await expect(as(ALI, sql)).rejects.toThrow(/permission denied/)
    })
    it("talaba xona va yotoqxonani o'zgartira olmaydi", async () => {
      expect(await as(ALI, `update rooms set price=1 returning id`)).toEqual([])
      expect(await as(ALI, `delete from rooms returning id`)).toEqual([])
      await expect(as(ALI, `insert into dormitories(name,latitude,longitude) values('X',1,1)`)).rejects.toThrow(/row-level security/)
    })
    it("talaba admin funksiyalarini chaqira olmaydi", async () => {
      const app = await apply(ALI)
      await expect(as(ALI, "select approve_application($1,$2)", [app, ROOM])).rejects.toThrow("NOT_ADMIN")
      await expect(as(ALI, "select reject_application($1,'x')", [app])).rejects.toThrow("NOT_ADMIN")
    })
    it("mehmon faqat faol yotoqxonalarni ko'radi", async () => {
      await db.exec(`update dormitories set is_active=false where id='${FEMALE}'`)
      expect(await as(null, "select id from dormitories")).toEqual([{ id: MIXED }])
      expect(await as(null, `select id from rooms where dormitory_id='${FEMALE}'`)).toEqual([])
      for (const t of ["profiles", "applications", "residencies", "attendance", "requests"]) {
        await expect(as(null, `select * from ${t}`)).rejects.toThrow(/permission denied/)
      }
      await expect(as(null, "select submit_application($1)", [MIXED])).rejects.toThrow(/permission denied/)
    })
  })

  describe("ariza va xona", () => {
    it("tasdiqlansa, talaba xonaga joylashadi va joylar kamayadi", async () => {
      expect(await one(`select total_capacity t, available_spots a from dormitories where id='${MIXED}'`)).toEqual({ t: 4, a: 3 })
      await approve(await apply(ALI, MIXED, ROOM))
      expect(await one(`select occupied from rooms where id='${ROOM}'`)).toEqual({ occupied: 2 })
      expect(await one(`select available_spots a from dormitories where id='${MIXED}'`)).toEqual({ a: 2 })
    })
    it("to'la xonaga ikkinchi talaba joylashmaydi", async () => {
      const [a, b] = [await apply(ALI, MIXED, ROOM), await apply(VALI, MIXED, ROOM)]
      await approve(a)
      await expect(approve(b)).rejects.toThrow("ROOM_FULL")
      expect(await one(`select status from applications where id='${b}'`)).toEqual({ status: "pending" })
    })
    it("takroriy ariza va yashovchi arizasi rad etiladi", async () => {
      const app = await apply(ALI)
      await expect(apply(ALI)).rejects.toThrow("ALREADY_PENDING")
      await approve(app)
      await expect(apply(ALI)).rejects.toThrow("ALREADY_RESIDENT")
      await expect(approve(app)).rejects.toThrow("APPLICATION_NOT_PENDING")
    })
    it("jins, profil va xona tekshiriladi", async () => {
      await expect(apply(ALI, FEMALE)).rejects.toThrow("GENDER_MISMATCH")
      await expect(apply(LOLA, FEMALE, ROOM)).rejects.toThrow("ROOM_NOT_FOUND")
      await as(ALI, `update profiles set phone=null where id='${ALI}'`)
      await expect(apply(ALI)).rejects.toThrow("PROFILE_INCOMPLETE")
    })
    it("rad etish sababni talab qiladi; bekor qilish faqat o'ziniki", async () => {
      const app = await apply(ALI)
      await expect(as(ADMIN, "select reject_application($1,' ')", [app])).rejects.toThrow("REASON_REQUIRED")
      await expect(as(VALI, "select cancel_application($1)", [app])).rejects.toThrow("APPLICATION_NOT_PENDING")
      await as(ALI, "select cancel_application($1)", [app])
      expect(await one(`select status from applications where id='${app}'`)).toEqual({ status: "cancelled" })
    })
    it("ko'chirish va chiqarish bandlikni yangilaydi", async () => {
      const res = await approve(await apply(ALI))
      const moved = (await as<{ id: string }>(ADMIN, "select transfer_resident($1,$2) as id", [res, ROOM2]))[0].id
      expect((await db.query("select occupied from rooms where dormitory_id=$1 order by room_number", [MIXED])).rows).toEqual([{ occupied: 1 }, { occupied: 1 }])
      await as(ADMIN, "select move_out($1)", [moved])
      expect(await one(`select occupied from rooms where id='${ROOM2}'`)).toEqual({ occupied: 0 })
      await expect(as(ADMIN, "select move_out($1)", [moved])).rejects.toThrow("RESIDENCY_NOT_ACTIVE")
      await apply(ALI)
    })
    it("admin sig'imni banddan kam qila olmaydi, bandlikni qo'lda yoza olmaydi", async () => {
      await approve(await apply(ALI))
      await expect(as(ADMIN, `update rooms set capacity=1 where id='${ROOM}'`)).rejects.toThrow("ROOM_OVER_CAPACITY")
      await expect(as(ADMIN, `update rooms set occupied=0 where id='${ROOM}'`)).rejects.toThrow(/permission denied/)
      await expect(as(ADMIN, `delete from rooms where id='${ROOM}'`)).rejects.toThrow(/foreign key/)
      expect(await as(ADMIN, `delete from rooms where id='${ROOM2}' returning id`)).toHaveLength(1)
      expect(await one(`select total_capacity t from dormitories where id='${MIXED}'`)).toEqual({ t: 2 })
    })
  })

  it("yashirilgan yotoqxonani faqat aloqador talaba va admin ko'radi", async () => {
    await approve(await apply(ALI))
    await db.exec(`update dormitories set is_active=false where id='${MIXED}'`)
    expect(await as(ALI, `select name from dormitories where id='${MIXED}'`)).toHaveLength(1)
    expect(await as(ALI, `select id from rooms where id='${ROOM}'`)).toHaveLength(1)
    expect(await as(VALI, `select name from dormitories where id='${MIXED}'`)).toEqual([])
    expect(await as(ADMIN, `select name from dormitories where id='${MIXED}'`)).toHaveLength(1)
    await expect(apply(VALI)).rejects.toThrow("DORMITORY_NOT_FOUND")
  })

  it("hisob o'chirilsa, ma'lumotlari ham o'chadi va joy bo'shaydi", async () => {
    await approve(await apply(ALI), ROOM2)
    await checkIn(ALI)
    await db.exec(`delete from auth.users where id='${ALI}'`)
    expect(await one(`select occupied from rooms where id='${ROOM2}'`)).toEqual({ occupied: 0 })
    for (const t of ["applications", "residencies", "attendance"]) {
      expect(await one(`select count(*)::int n from ${t}`)).toEqual({ n: 0 })
    }
  })

  describe("davomat", () => {
    beforeEach(async () => void (await approve(await apply(ALI))))
    it("masofani server hisoblaydi", async () => {
      // 0.01 daraja kenglik taxminan 1112 m
      expect(await checkIn(ALI, 38.87)).toMatchObject({ is_inside: false, distance_m: 1112 })
      expect(await checkIn(ALI)).toMatchObject({ is_inside: true, distance_m: 0 })
      expect(await checkIn(ALI, 38.87)).toMatchObject({ is_inside: true, distance_m: 0 })
      expect(await one("select count(*)::int n from attendance")).toEqual({ n: 1 })
    })
    it("noto'g'ri so'rovlarni rad etadi", async () => {
      await expect(checkIn(VALI)).rejects.toThrow("NOT_RESIDENT")
      await expect(checkIn(ALI, 38.86, 65.78, 10, true)).rejects.toThrow("MOCK_LOCATION")
      await expect(checkIn(ALI, 38.86, 65.78, 500)).rejects.toThrow("LOW_ACCURACY")
      await expect(checkIn(ALI, 999)).rejects.toThrow("INVALID_LOCATION")
    })
    it("belgilangan vaqtdan tashqarida yopiq", async () => {
      await db.exec(`update dormitories set
        checkin_start = case when local_now()::time < '12:00' then time '22:00' else time '00:00' end,
        checkin_end   = case when local_now()::time < '12:00' then time '23:00' else time '01:00' end`)
      await expect(checkIn(ALI)).rejects.toThrow("OUTSIDE_WINDOW")
    })
    it("hisobot belgilanmaganlarni ham ko'rsatadi", async () => {
      await approve(await apply(VALI), ROOM2)
      await checkIn(ALI)
      const today = (await one<{ d: string }>("select local_now()::date::text d")).d
      const rows = await as(ADMIN, "select full_name, room_number, status from attendance_report($1, $2)", [MIXED, today])
      expect(rows).toEqual([
        { full_name: "Ali", room_number: "101", status: "present" },
        { full_name: "Vali", room_number: "102", status: "missing" },
      ])
    })
  })

  describe("so'rovlar", () => {
    const send = async (uid: string, body = "Jo'mrak oqyapti", category = "repair") =>
      (await as<{ id: string }>(uid, "select submit_request($1,$2) as id", [category, body]))[0].id
    const handle = (uid: string, id: string, status: string, note: string | null = null) =>
      as(uid, "select handle_request($1,$2,$3)", [id, status, note])

    it("faqat yashovchi yuboradi, xonasi avtomatik yoziladi, boshqalar ko'rmaydi", async () => {
      await expect(send(ALI)).rejects.toThrow("NOT_RESIDENT")
      await approve(await apply(ALI))
      const id = await send(ALI, "  Chiroq yonmayapti ")
      expect(await as(ALI, "select body, status, room_id from requests")).toEqual([{ body: "Chiroq yonmayapti", status: "new", room_id: ROOM }])
      expect(await as(VALI, "select id from requests")).toEqual([])
      expect(await as(ADMIN, "select id from requests")).toEqual([{ id }])
    })
    it("noto'g'ri matn, tur va ortiqcha so'rov rad etiladi", async () => {
      await approve(await apply(ALI))
      await expect(send(ALI, "   ")).rejects.toThrow("BODY_REQUIRED")
      await expect(send(ALI, "x".repeat(1001))).rejects.toThrow("BODY_TOO_LONG")
      await expect(send(ALI, "x", "pul")).rejects.toThrow("INVALID_CATEGORY")
      for (let i = 0; i < 5; i++) await send(ALI)
      await expect(send(ALI)).rejects.toThrow("TOO_MANY_REQUESTS")
      await expect(as(ALI, "update requests set status='done'")).rejects.toThrow(/permission denied/)
    })
    it("admin holatini o'zgartiradi, yopilgani qayta ochilmaydi", async () => {
      await approve(await apply(ALI))
      const id = await send(ALI)
      await expect(handle(ALI, id, "done")).rejects.toThrow("NOT_ALLOWED")
      await expect(handle(ADMIN, id, "rejected")).rejects.toThrow("REASON_REQUIRED")
      await expect(handle(ADMIN, id, "new")).rejects.toThrow("INVALID_STATUS")
      await handle(ADMIN, id, "in_progress", "Ertaga usta keladi")
      await handle(ADMIN, id, "done")
      expect(await as(ALI, "select status, admin_note from requests")).toEqual([{ status: "done", admin_note: "Ertaga usta keladi" }])
      await expect(handle(ADMIN, id, "rejected", "kech")).rejects.toThrow("REQUEST_CLOSED")
    })
  })

  describe("mobil ilova bo'limlari", () => {
    const rpc = async <T,>(uid: string, call: string, params: unknown[] = []) =>
      (await as<{ r: T }>(uid, `select ${call} as r`, params))[0].r
    const lead = (user: string, floor = 1) => as(ADMIN, "select set_floor_leader($1,$2,$3)", [MIXED, floor, user])
    type Duty = { id: string; room: string; done: boolean; mine: boolean; today: boolean }
    type Charges = { paid_sum: number; debt_sum: number; debt_count: number; items: { user_id: string; month: string; amount: number; paid: boolean }[] }
    // Ali 101-xonada (1-qavat), Vali 201-xonada (2-qavat)
    const SECOND = id(24)
    beforeEach(async () => {
      await db.exec(`insert into rooms(id, dormitory_id, room_number, capacity, price) values ('${SECOND}','${MIXED}','201',2,300000);
        update rooms set price = 200000 where id = '${ROOM}'`)
      await approve(await apply(ALI))
      await approve(await apply(VALI), SECOND)
    })

    it("qavat xona raqamidan olinadi, joy bo'sh o'rindan beriladi", async () => {
      const floors = await db.query("select room_number, floor from rooms order by room_number")
      expect(floors.rows).toEqual([{ room_number: "101", floor: 1 }, { room_number: "102", floor: 1 }, { room_number: "201", floor: 2 }, { room_number: "A1", floor: 1 }])
      expect(await one("select floor from rooms where false union all select greatest(coalesce(substring('1204' from '^(\\d{1,2})\\d{2}(?:\\D|$)')::int, 1), 1)")).toEqual({ floor: 12 })
      expect(await rpc(ALI, "app_home()")).toMatchObject({ role: "student", residence: { room: "101", floor: 1, bed: 1 } })
    })
    it("yangi jadvallar to'g'ridan-to'g'ri yopiq, ichki funksiyalar ham", async () => {
      for (const t of ["floor_leaders", "payments", "duties", "cleanliness", "notifications", "notification_reads"]) {
        await expect(as(ALI, `select * from ${t}`)).rejects.toThrow(/permission denied/)
      }
      await expect(as(ALI, "select * from charge_rows(null, null)")).rejects.toThrow(/permission denied/)
      await expect(as(null, "select app_home()")).rejects.toThrow(/permission denied/)
    })
    it("oddiy talaba boshqaruv bo'limlarini ocholmaydi", async () => {
      for (const f of ["app_overview()", "app_residents()", "app_cleanliness()", "mark_attendance('[]')", "save_cleanliness('[]')",
        "send_notification('all',null,'system','a','b')"]) await expect(rpc(ALI, f)).rejects.toThrow("NOT_ALLOWED")
      await expect(rpc(ALI, "set_payment($1, current_date, true)", [ALI])).rejects.toThrow("NOT_ADMIN")
      await expect(rpc(ALI, "set_floor_leader($1,1,$2)", [MIXED, ALI])).rejects.toThrow("NOT_ADMIN")
      await expect(rpc(LOLA, "app_duties()")).rejects.toThrow("NOT_RESIDENT")
    })
    it("sardor faqat o'z qavatini ko'radi va ko'chsa huquqi tugaydi", async () => {
      await expect(lead(VALI)).rejects.toThrow("NOT_ON_FLOOR")
      await lead(ALI)
      expect(await rpc(ALI, "app_home()")).toMatchObject({ role: "leader", lead_floor: 1 })
      expect((await rpc<{ user_id: string }[]>(ALI, "app_residents($1)", [FEMALE])).map((r) => r.user_id)).toEqual([ALI])
      expect((await rpc<{ floors: object[] }>(ALI, "app_overview()")).floors).toMatchObject([{ floor: 1, residents: 1, rooms: 2, debt: 200000, leader: "Ali", duty_room: "101" }])
      expect((await rpc<Charges>(ALI, "app_charges()")).items.map((c) => c.user_id)).toEqual([ALI])
      await expect(rpc(ALI, "mark_attendance($1)", [JSON.stringify([{ user_id: VALI, status: "present" }])])).rejects.toThrow("NOT_ALLOWED")
      await expect(rpc(ALI, "save_cleanliness($1)", [JSON.stringify([{ room_id: SECOND, score: 5 }])])).rejects.toThrow("NOT_ALLOWED")
      await expect(rpc(ALI, "send_notification('all',null,'system','a','b')")).rejects.toThrow("NOT_ALLOWED")
      await expect(rpc(ALI, "send_notification('floor',2,'system','a','b')")).rejects.toThrow("NOT_ALLOWED")
      const home = await one<{ id: string }>(`select id from residencies where user_id='${ALI}'`)
      await as(ADMIN, "select transfer_resident($1,$2)", [home.id, SECOND])
      await expect(rpc(ALI, "app_residents()")).rejects.toThrow("NOT_ALLOWED")
    })
    it("oylik qarz hisoblanadi, to'lov bir marta yoziladi va bekor qilinsa tarix qoladi", async () => {
      await db.exec(`update dormitories set payments_from = local_now()::date - interval '2 years';
        update residencies set start_date = (date_trunc('month', local_now()) - interval '2 months')::date where user_id = '${ALI}'`)
      const mine = await rpc<Charges>(ALI, "app_charges()")
      expect([mine.debt_count, mine.debt_sum, mine.paid_sum]).toEqual([3, 600000, 0])
      const month = mine.items[2].month
      const pay = (paid: boolean) => rpc(ADMIN, "set_payment($1,$2,$3)", [ALI, month, paid])
      await pay(true)
      await expect(pay(true)).rejects.toThrow("PAYMENT_NOT_FOUND")
      await db.exec(`update rooms set price = 250000 where id = '${ROOM}'`)
      expect(await rpc(ALI, "app_charges()")).toMatchObject({ debt_sum: 500000, paid_sum: 200000 })
      await pay(false)
      await expect(pay(false)).rejects.toThrow("PAYMENT_NOT_FOUND")
      await expect(rpc(ADMIN, "set_payment($1,'2000-01-01',true)", [ALI])).rejects.toThrow("PAYMENT_NOT_FOUND")
      expect(await one("select count(*)::int n, count(voided_by)::int v from payments")).toEqual({ n: 1, v: 1 })
      expect((await rpc<Charges>(ADMIN, "app_charges($1)", [MIXED])).debt_count).toBe(4)
    })
    it("oy ichida ko'chgan talabadan bir oy uchun bir marta olinadi", async () => {
      const home = await one<{ id: string }>(`select id from residencies where user_id='${ALI}'`)
      await as(ADMIN, "select transfer_resident($1,$2)", [home.id, SECOND])
      expect(await rpc(ALI, "app_charges()")).toMatchObject({ debt_count: 1, debt_sum: 300000 })
    })
    it("navbat xonama-xona aylanadi, hisobotni faqat navbatchi xona bir marta topshiradi", async () => {
      await approve(await apply(LOLA), ROOM2)
      const today = async (uid: string) => (await rpc<Duty[]>(uid, "app_duties()")).find((d) => d.today)!
      const first = await today(ALI)
      expect(first).toMatchObject({ room: "101", mine: true, done: false })
      await expect(rpc(LOLA, "submit_duty_report($1,'x')", [first.id])).rejects.toThrow("DUTY_CLOSED")
      await expect(rpc(ALI, "submit_duty_report($1,' ')", [first.id])).rejects.toThrow("BODY_REQUIRED")
      await expect(rpc(ALI, "submit_duty_report($1,'x','<svg>')", [first.id])).rejects.toThrow("INVALID_PHOTO")
      await rpc(ALI, "submit_duty_report($1,'Tozalandi','/9j/AAAA')", [first.id])
      await expect(rpc(ALI, "submit_duty_report($1,'yana')", [first.id])).rejects.toThrow("DUTY_CLOSED")
      expect(await rpc(ALI, "app_photo($1)", [first.id])).toBe("/9j/AAAA")
      await expect(rpc(VALI, "app_photo($1)", [first.id])).rejects.toThrow("PHOTO_NOT_FOUND")
      await db.exec("update duties set date = date - 1")
      expect(await today(ALI)).toMatchObject({ room: "102", mine: false })
      await db.exec("update duties set date = date - 1")
      expect(await today(ALI)).toMatchObject({ room: "101" })
    })
    it("tozalik bahosi kuniga bitta, qayta saqlansa yangilanadi", async () => {
      const save = (score: number) => rpc(ADMIN, "save_cleanliness($1,$2)", [JSON.stringify([{ room_id: ROOM, score, comment: " toza " }]), MIXED])
      await expect(save(6)).rejects.toThrow("INVALID_SCORE")
      await save(3)
      await save(5)
      expect(await rpc(ADMIN, "app_cleanliness($1)", [MIXED])).toMatchObject([{ room: "101", score: 5, comment: "toza" }, { room: "102", score: null }, { room: "201" }])
      expect(await rpc(ADMIN, "app_overview($1)", [MIXED])).toMatchObject({ clean_score: 5 })
    })
    it("qo'lda belgilangan davomat ajralib turadi, GPS tasdig'i ustun", async () => {
      await lead(ALI)
      const mark = (uid: string, user: string, status: string) => rpc(uid, "mark_attendance($1,$2)", [JSON.stringify([{ user_id: user, status }]), MIXED])
      await expect(mark(ALI, ALI, "present")).rejects.toThrow("CANNOT_CHANGE_SELF")
      await expect(mark(ADMIN, ALI, "late")).rejects.toThrow("INVALID_STATUS")
      await mark(ADMIN, ALI, "excused")
      expect(await rpc(ADMIN, "app_residents($1)", [MIXED])).toMatchObject([{ status: "excused", manual: true }, { status: "missing", manual: false }])
      await checkIn(ALI, 38.87)
      expect(await one("select excused, is_inside, marked_by from attendance")).toEqual({ excused: true, is_inside: false, marked_by: null })
      await checkIn(ALI)
      expect(await one("select excused, is_inside, marked_by, distance_m from attendance")).toEqual({ excused: false, is_inside: true, marked_by: null, distance_m: 0 })
    })
    it("xabarnoma faqat tegishli odamlarga boradi va o'qilgan bo'ladi", async () => {
      await lead(ALI)
      const send = (audience: string, floor: number | null, title: string) =>
        rpc(ADMIN, "send_notification($1,$2,'system',$3,'matn',$4)", [audience, floor, title, MIXED])
      await send("all", null, "hamma")
      await send("leaders", null, "sardor")
      await send("floor", 2, "ikki")
      await expect(send("floor", null, "x")).rejects.toThrow("INVALID_AUDIENCE")
      const titles = async (uid: string) => (await rpc<{ title: string }[]>(uid, "app_notifications()")).map((n) => n.title).sort()
      expect([await titles(ALI), await titles(VALI)]).toEqual([["hamma", "sardor"], ["hamma", "ikki"]])
      await rpc(ALI, "read_notifications()")
      const read = async (uid: string) => (await rpc<{ read: boolean }[]>(uid, "app_notifications()")).every((n) => n.read)
      expect([await read(ALI), await read(VALI)]).toEqual([true, false])
    })
    it("sardor o'z qavati murojaatiga javob beradi, boshqasiga yo'q", async () => {
      await lead(ALI)
      const other = (await as<{ id: string }>(VALI, "select submit_request('repair','Eshik') as id"))[0].id
      const own = (await as<{ id: string }>(ALI, "select submit_request('repair','Deraza') as id"))[0].id
      await expect(rpc(ALI, "handle_request($1,'done')", [other])).rejects.toThrow("NOT_ALLOWED")
      await rpc(ALI, "handle_request($1,'done')", [own])
      expect(await rpc(ALI, "app_requests()")).toMatchObject([{ id: own, status: "done", can_handle: true }])
      expect(await rpc(ADMIN, "app_requests($1)", [MIXED])).toHaveLength(2)
    })
  })

  describe("adminlar", () => {
    it("faqat emaili tasdiqlangan boshqa foydalanuvchini admin qiladi", async () => {
      await as(ADMIN, "select set_role_by_email(' VALI@x.test ','admin')")
      expect(await one(`select role from profiles where id='${VALI}'`)).toEqual({ role: "admin" })
      await expect(as(ADMIN, "select set_role_by_email('lola@x.test','admin')")).rejects.toThrow("USER_NOT_FOUND")
      await expect(as(ADMIN, "select set_role_by_email('admin@x.test','student')")).rejects.toThrow("CANNOT_CHANGE_SELF")
    })
  })
})

it("mavjud ma'lumotli bazani yangilaydi", async () => {
  const [baseline, ...rest] = readdirSync(MIGRATIONS).sort()
  db = new PGlite()
  await db.exec(supabaseStub(true))
  await migrate(db, [baseline])
  await db.exec(`
    insert into auth.users(id,email) values('${ALI}','ali@x.test');
    insert into dormitories(id,name,latitude,longitude,total_capacity,available_spots) values('${MIXED}','A',1,1,320,42);
    insert into rooms(id,dormitory_id,room_number,capacity,occupied) values('${ROOM}','${MIXED}','101',2,2),('${ROOM2}','${MIXED}','102',3,1);
    insert into applications(user_id,dormitory_id) values('${ALI}','${MIXED}'),('${ALI}','${MIXED}');`)
  await db.exec(readFileSync(join(MIGRATIONS, rest[0]), "utf8")) // tuzatish avval qo'lda ishlatilgan bo'lsa
  await migrate(db, rest)
  expect(await one("select total_capacity t, available_spots a from dormitories")).toEqual({ t: 5, a: 2 })
  expect(await one("select count(*)::int n from applications where status='pending'")).toEqual({ n: 1 })
}, 30_000)
