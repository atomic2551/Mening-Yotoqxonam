package com.talabalar.turarjoy.data

import java.io.IOException
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

/** [code] baza funksiyasi yoki Supabase Auth qaytargan barqaror xato kodi. */
class BackendException(val code: String) : Exception(code)

/** Barcha metodlar bloklaydi: faqat fon oqimidan chaqiring. */
class Backend(
    private val baseUrl: String,
    private val apiKey: String,
    private val store: SessionStore,
    private val http: Http = UrlConnectionHttp,
    private val nowSeconds: () -> Long = { System.currentTimeMillis() / 1000 },
) {
    private val storeLock = Any()
    val isLoggedIn get() = store.load() != null

    fun login(email: String, password: String) {
        val body = JSONObject().put("email", email).put("password", password)
        val session = parseSession(authRequest("password", body))
        synchronized(storeLock) { store.save(session) }
    }

    fun logout() {
        val session = synchronized(storeLock) { store.load().also { store.save(null) } }
        if (session != null) {
            // Internet bo'lmasa ham telefondan chiqish ishlashi kerak.
            runCatching { http.send("POST", "$baseUrl/auth/v1/logout?scope=local", headers(session.accessToken), "{}") }
        }
    }

    /** Admin uchun tanlangan yotoqxona; boshqalarga server o'z yotoqxonasini beradi. */
    @Volatile var dormitoryId: String? = null

    fun home(): Home = parseHome(store.load()?.userId.orEmpty(), JSONObject(rpc("app_home")))
    fun overview(): Overview = parseOverview(JSONObject(rpc("app_overview")))
    fun residents(): List<Resident> = JSONArray(rpc("app_residents")).map(::parseResident)
    fun charges(): Charges = parseCharges(JSONObject(rpc("app_charges")))
    fun duties(): List<Duty> = JSONArray(rpc("app_duties")).map(::parseDuty)
    fun cleanliness(): List<RoomScore> = JSONArray(rpc("app_cleanliness")).map(::parseRoomScore)
    fun requests(): List<ServiceRequest> = JSONArray(rpc("app_requests")).map(::parseRequest)
    fun notices(): List<Notice> = JSONArray(rpc("app_notifications")).map(::parseNotice)

    /** Rasm base64 JPEG ko'rinishida; javob JSON satri bo'lgani uchun massivga o'rab o'qiladi. */
    fun photo(id: String): String = JSONArray("[" + rpc("app_photo", "p_id" to id) + "]").getString(0)

    fun history(): List<Attendance> = JSONArray(
        authorized("GET") { "/rest/v1/attendance?select=date,is_inside,excused,distance_m,checked_at&order=date.desc&limit=30&user_id=eq.${it.userId}" },
    ).map(::parseAttendance)

    fun checkIn(latitude: Double, longitude: Double, accuracyMeters: Float, isMock: Boolean): Attendance = parseAttendance(
        JSONObject(
            call("check_in", "p_latitude" to latitude, "p_longitude" to longitude, "p_accuracy_m" to accuracyMeters.toDouble(), "p_is_mock" to isMock),
        ),
    )

    fun submitRequest(category: String, text: String) { call("submit_request", "p_category" to category, "p_body" to text) }
    fun handleRequest(id: String, status: String, note: String) {
        call("handle_request", "p_request_id" to id, "p_status" to status, "p_admin_note" to note)
    }
    fun setFloorLeader(floor: Int, userId: String) { rpc("set_floor_leader", "p_floor" to floor, "p_user_id" to userId) }
    fun setPayment(userId: String, month: String, paid: Boolean) {
        call("set_payment", "p_user_id" to userId, "p_month" to month, "p_paid" to paid)
    }
    fun submitDutyReport(dutyId: String, report: String, photo: String?) {
        call("submit_duty_report", "p_duty_id" to dutyId, "p_report" to report, "p_photo" to photo)
    }
    fun saveCleanliness(items: List<ScoreInput>) {
        val rows = items.map { JSONObject().put("room_id", it.roomId).put("score", it.score).put("comment", it.comment).put("photo", it.photo) }
        rpc("save_cleanliness", "p_items" to JSONArray(rows))
    }
    fun markAttendance(statuses: Map<String, String>) {
        rpc("mark_attendance", "p_items" to JSONArray(statuses.map { (user, status) -> JSONObject().put("user_id", user).put("status", status) }))
    }
    fun sendNotice(audience: String, floor: Int?, type: String, title: String, message: String) {
        rpc("send_notification", "p_audience" to audience, "p_floor" to floor, "p_type" to type, "p_title" to title, "p_message" to message)
    }
    fun markNoticesRead() { rpc("read_notifications") }

    private fun rpc(name: String, vararg params: Pair<String, Any?>) = call(name, *params, "p_dormitory_id" to dormitoryId)

    private fun call(name: String, vararg params: Pair<String, Any?>): String {
        val body = JSONObject()
        params.forEach { (key, value) -> body.put(key, value ?: JSONObject.NULL) }
        return authorized("POST", body.toString()) { "/rest/v1/rpc/$name" }
    }

    private fun authorized(method: String, body: String? = null, path: (Session) -> String): String {
        val current = store.load() ?: throw BackendException(SESSION_EXPIRED)
        val session = if (current.expiresAtSeconds - 60 <= nowSeconds()) refresh(current) else current
        var response = http.send(method, baseUrl + path(session), headers(session.accessToken), body)
        if (response.status == 401) {
            val renewed = refresh(session)
            response = http.send(method, baseUrl + path(renewed), headers(renewed.accessToken), body)
        }
        return response.requireSuccess()
    }

    /** Bir vaqtda ikki so'rov bitta refresh tokenni ishlatib qo'ymasligi uchun sinxron. */
    @Synchronized
    private fun refresh(stale: Session): Session {
        val latest = store.load() ?: throw BackendException(SESSION_EXPIRED)
        if (latest.accessToken != stale.accessToken) return latest
        val body = try {
            authRequest("refresh_token", JSONObject().put("refresh_token", latest.refreshToken))
        } catch (e: BackendException) {
            // Server vaqtincha ishlamasa sessiya saqlanadi, faqat token rad etilsa o'chiriladi.
            if (e.code == SERVER_ERROR || e.code == "over_request_rate_limit") throw e
            replaceSession(latest, null)
            throw BackendException(SESSION_EXPIRED)
        }
        return parseSession(body).also { replaceSession(latest, it) }
    }

    /** So'rov ketayotganda foydalanuvchi chiqib ketgan bo'lsa, eski sessiyani qayta yozmaydi. */
    private fun replaceSession(expected: Session, renewed: Session?) = synchronized(storeLock) {
        if (store.load() != expected) throw BackendException(SESSION_EXPIRED)
        store.save(renewed)
    }

    private fun authRequest(grant: String, body: JSONObject) =
        http.send("POST", "$baseUrl/auth/v1/token?grant_type=$grant", headers(null), body.toString()).requireSuccess()

    private fun headers(token: String?) = buildMap {
        put("apikey", apiKey)
        put("Content-Type", "application/json")
        put("Accept", "application/json")
        if (token != null) put("Authorization", "Bearer $token")
    }

    private fun HttpResponse.requireSuccess(): String {
        if (status in 200..299) return body
        if (status >= 500) throw BackendException(SERVER_ERROR)
        val json = try { JSONObject(body) } catch (_: JSONException) { throw BackendException(SERVER_ERROR) }
        // Auth: error_code; PostgREST: raise exception matni message ichida keladi.
        throw BackendException(json.optString("error_code").ifEmpty { json.optString("message") }.ifEmpty { SERVER_ERROR })
    }

    private fun parseSession(body: String): Session {
        val json = JSONObject(body)
        return Session(
            accessToken = json.getString("access_token"),
            refreshToken = json.getString("refresh_token"),
            userId = json.getJSONObject("user").getString("id"),
            expiresAtSeconds = nowSeconds() + json.getLong("expires_in"),
        )
    }

    companion object {
        const val SESSION_EXPIRED = "SESSION_EXPIRED"
        const val SERVER_ERROR = "SERVER_ERROR"
    }
}

fun errorText(error: Throwable): String = when (error) {
    is BackendException -> when (error.code) {
        Backend.SESSION_EXPIRED -> "Sessiya tugadi. Qaytadan kiring."
        "invalid_credentials" -> "Email yoki parol noto'g'ri."
        "email_not_confirmed" -> "Email tasdiqlanmagan. Pochtangizdagi havolani bosing."
        "over_request_rate_limit" -> "Juda ko'p urinish. Birozdan keyin qayta urining."
        "NOT_RESIDENT" -> "Siz hali yotoqxonaga joylashtirilmagansiz."
        "OUTSIDE_WINDOW" -> "Hozir davomat vaqti emas."
        "MOCK_LOCATION" -> "Soxta joylashuv ilovasi aniqlandi. Uni o'chirib, qayta urining."
        "LOW_ACCURACY" -> "Joylashuv aniq emas. Aniq joylashuvga ruxsat bering va deraza yoniga boring."
        "INVALID_LOCATION" -> "Joylashuv noto'g'ri aniqlandi. Qayta urining."
        "BODY_REQUIRED" -> "Muammoni yozing."
        "BODY_TOO_LONG" -> "Matn 1000 belgidan oshmasin."
        "TOO_MANY_REQUESTS" -> "Sizda 5 ta ochiq murojaat bor. Avval ularning javobini kuting."
        "NOT_ALLOWED", "NOT_ADMIN" -> "Bu amalga huquqingiz yo'q."
        "NOT_ON_FLOOR" -> "Bu talaba shu qavatda yashamaydi."
        "CANNOT_CHANGE_SELF" -> "O'z davomatingizni o'zingiz qo'lda belgilay olmaysiz."
        "REASON_REQUIRED" -> "Rad etish sababini yozing."
        "REQUEST_CLOSED" -> "Bu murojaat allaqachon yopilgan."
        "PAYMENT_NOT_FOUND" -> "Bu to'lov allaqachon o'zgartirilgan. Ro'yxatni yangilang."
        "DUTY_CLOSED" -> "Hisobotni faqat navbatchi xona, o'z kunida bir marta topshiradi."
        "NO_LOCATION" -> "Joylashuv aniqlanmadi. GPS yoqilganini tekshirib, ochiqroq joyda qayta urining."
        "INVALID_PHOTO" -> "Rasm yaroqsiz yoki juda katta."
        "PHOTO_NOT_FOUND" -> "Rasm topilmadi."
        else -> "Serverda xatolik. Birozdan keyin qayta urining."
    }
    is IOException -> "Serverga ulanib bo'lmadi. Internetni tekshirib, qayta urining."
    else -> "Kutilmagan xatolik. Qayta urining."
}
