const MESSAGES: Record<string, string> = {
  // Baza funksiyalari
  NOT_AUTHENTICATED: "Avval hisobingizga kiring.",
  NOT_ADMIN: "Bu amal uchun admin huquqi kerak.",
  PROFILE_INCOMPLETE: "Avval profilda ism, telefon va jinsni to'ldiring.",
  NOTE_TOO_LONG: "Izoh 1000 belgidan oshmasligi kerak.",
  ALREADY_RESIDENT: "Talaba allaqachon yotoqxonada yashaydi.",
  ALREADY_PENDING: "Ko'rib chiqilayotgan arizangiz bor. Avval uning javobini kuting.",
  DORMITORY_NOT_FOUND: "Yotoqxona topilmadi yoki ariza qabul qilmayapti.",
  GENDER_MISMATCH: "Bu yotoqxona talabaning jinsiga mos emas.",
  ROOM_NOT_FOUND: "Xona topilmadi.",
  ROOM_FULL: "Bu xonada bo'sh joy qolmagan.",
  ROOM_OVER_CAPACITY: "Yashovchilar soni xona sig'imidan oshib ketadi.",
  APPLICATION_NOT_PENDING: "Bu ariza allaqachon ko'rib chiqilgan.",
  REASON_REQUIRED: "Rad etish sababini yozing.",
  RESIDENCY_NOT_ACTIVE: "Bu talaba allaqachon chiqarilgan.",
  REQUEST_CLOSED: "Bu so'rov allaqachon yopilgan.",
  SAME_ROOM: "Talaba shu xonaning o'zida yashaydi.",
  USER_NOT_FOUND: "Bunday tasdiqlangan email topilmadi. Avval ro'yxatdan o'tishi kerak.",
  CANNOT_CHANGE_SELF: "O'z huquqingizni o'zingiz o'zgartira olmaysiz.",
  // Supabase Auth
  invalid_credentials: "Email yoki parol noto'g'ri.",
  email_not_confirmed: "Email hali tasdiqlanmagan. Pochtangizdagi havolani bosing.",
  user_already_exists: "Bu email bilan hisob mavjud. Kirish sahifasidan foydalaning.",
  weak_password: "Parol juda oddiy. Kamida 8 ta belgi kiriting.",
  same_password: "Yangi parol eskisidan farq qilishi kerak.",
  email_address_invalid: "Email manzili noto'g'ri.",
  over_email_send_rate_limit: "Juda ko'p xat so'raldi. Birozdan keyin urinib ko'ring.",
  over_request_rate_limit: "Juda ko'p urinish. Birozdan keyin qayta urinib ko'ring.",
  // Postgres
  "23505": "Bunday yozuv allaqachon mavjud.",
  "23503": "Bu yozuv boshqa ma'lumotlarga bog'langan, o'chirib bo'lmaydi.",
  "23514": "Kiritilgan qiymat ruxsat etilgan chegaradan tashqarida.",
}

export function errorMessage(error: { message?: string; code?: string } | null | undefined): string {
  return (
    MESSAGES[error?.message ?? ""] ??
    MESSAGES[error?.code ?? ""] ??
    "Amal bajarilmadi. Internetni tekshirib, qayta urinib ko'ring."
  )
}
