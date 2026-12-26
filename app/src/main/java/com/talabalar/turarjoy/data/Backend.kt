package com.talabalar.turarjoy.data

import java.io.IOException
import org.json.JSONArray
import org.json.JSONException
import org.json.JSONObject

data class Residence(val dormitory: String, val room: String, val checkInStart: String, val checkInEnd: String)
data class Attendance(val date: String, val isInside: Boolean, val distanceMeters: Int?, val checkedAt: String)

data class ServiceRequest(val id: String, val category: String, val body: String, val status: String, val adminNote: String?, val createdAt: String)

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

    fun residence(): Residence? {
        val rows = JSONArray(
            authorized("GET") { "/rest/v1/residencies?select=rooms(room_number),dormitories(name,checkin_start,checkin_end)&end_date=is.null&user_id=eq.${it.userId}" },
        )
        if (rows.length() == 0) return null
        val row = rows.getJSONObject(0)
        val dormitory = row.getJSONObject("dormitories")
        return Residence(
            dormitory = dormitory.getString("name"),
            room = row.getJSONObject("rooms").getString("room_number"),
            checkInStart = dormitory.getString("checkin_start").take(5),
            checkInEnd = dormitory.getString("checkin_end").take(5),
        )
    }

    fun history(): List<Attendance> {
        val rows = JSONArray(
            authorized("GET") { "/rest/v1/attendance?select=date,is_inside,distance_m,checked_at&order=date.desc&limit=30&user_id=eq.${it.userId}" },
        )
        return List(rows.length()) { parseAttendance(rows.getJSONObject(it)) }
    }

    fun checkIn(latitude: Double, longitude: Double, accuracyMeters: Float, isMock: Boolean): Attendance {
        val body = JSONObject()
            .put("p_latitude", latitude).put("p_longitude", longitude)
            .put("p_accuracy_m", accuracyMeters.toDouble()).put("p_is_mock", isMock)
        return parseAttendance(JSONObject(authorized("POST", body.toString()) { "/rest/v1/rpc/check_in" }))
    }

    fun requests(): List<ServiceRequest> {
        val rows = JSONArray(
            authorized("GET") { "/rest/v1/requests?select=id,category,body,status,admin_note,created_at&order=created_at.desc&limit=30&user_id=eq.${it.userId}" },
        )
        return List(rows.length()) {
            val row = rows.getJSONObject(it)
            ServiceRequest(
                id = row.getString("id"),
                category = row.getString("category"),
                body = row.getString("body"),
                status = row.getString("status"),
                adminNote = if (row.isNull("admin_note")) null else row.getString("admin_note"),
                createdAt = row.getString("created_at"),
            )
        }
    }

    fun submitRequest(category: String, text: String) {
        val body = JSONObject().put("p_category", category).put("p_body", text)
        authorized("POST", body.toString()) { "/rest/v1/rpc/submit_request" }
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

    private fun parseAttendance(json: JSONObject) = Attendance(
        date = json.getString("date"),
        isInside = json.getBoolean("is_inside"),
        distanceMeters = if (json.isNull("distance_m")) null else json.getInt("distance_m"),
        checkedAt = json.getString("checked_at"),
    )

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
        "TOO_MANY_REQUESTS" -> "Sizda 5 ta ochiq so'rov bor. Avval ularning javobini kuting."
        else -> "Serverda xatolik. Birozdan keyin qayta urining."
    }
    is IOException -> "Internet yo'q. Ulanishni tekshirib, qayta urining."
    else -> "Kutilmagan xatolik. Qayta urining."
}
