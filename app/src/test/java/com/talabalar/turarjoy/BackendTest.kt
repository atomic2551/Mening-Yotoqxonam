package com.talabalar.turarjoy

import com.talabalar.turarjoy.data.Backend
import com.talabalar.turarjoy.data.BackendException
import com.talabalar.turarjoy.data.Http
import com.talabalar.turarjoy.data.HttpResponse
import com.talabalar.turarjoy.data.ScoreInput
import com.talabalar.turarjoy.data.Session
import com.talabalar.turarjoy.data.SessionStore
import com.talabalar.turarjoy.data.errorText
import com.talabalar.turarjoy.ui.formatDate
import com.talabalar.turarjoy.ui.formatDateLong
import com.talabalar.turarjoy.ui.formatMonth
import com.talabalar.turarjoy.ui.formatSum
import com.talabalar.turarjoy.ui.formatTime
import com.talabalar.turarjoy.ui.matches
import com.talabalar.turarjoy.ui.today
import com.talabalar.turarjoy.ui.utcDate
import java.io.IOException
import java.util.Date
import org.json.JSONObject
import org.junit.Assert.assertEquals
import org.junit.Assert.assertFalse
import org.junit.Assert.assertNull
import org.junit.Assert.assertThrows
import org.junit.Assert.assertTrue
import org.junit.Test

class BackendTest {
    private class MemoryStore(var session: Session? = null) : SessionStore {
        override fun load() = session
        override fun save(session: Session?) { this.session = session }
    }
    private class FakeHttp(vararg responses: HttpResponse) : Http {
        private val queue = ArrayDeque(responses.toList())
        val calls = mutableListOf<Triple<String, Map<String, String>, String?>>()
        override fun send(method: String, url: String, headers: Map<String, String>, body: String?): HttpResponse {
            calls += Triple(url, headers, body)
            return queue.removeFirst()
        }
    }

    private val token = """{"access_token":"new","refresh_token":"r2","expires_in":3600,"user":{"id":"u1"}}"""
    private val record = """{"date":"2026-12-25","is_inside":true,"distance_m":11,"checked_at":"2026-12-25T16:00:00.1+00:00"}"""
    private val valid = Session("old", "r1", "u1", expiresAtSeconds = 10_000)
    private fun backend(store: SessionStore, http: Http, now: Long = 1_000) = Backend("https://x", "key", store, http) { now }

    @Test fun loginSavesSession() {
        val store = MemoryStore()
        backend(store, FakeHttp(HttpResponse(200, token))).login("a@x.test", "p")
        assertEquals(Session("new", "r2", "u1", 4_600), store.session)
    }

    @Test fun wrongPasswordIsTranslated() {
        val http = FakeHttp(HttpResponse(400, """{"code":400,"error_code":"invalid_credentials","msg":"Invalid login credentials"}"""))
        val error = assertThrows(BackendException::class.java) { backend(MemoryStore(), http).login("a", "b") }
        assertEquals("Email yoki parol noto'g'ri.", errorText(error))
    }

    @Test fun checkInSendsLocationAndParsesResult() {
        val http = FakeHttp(HttpResponse(200, record))
        val result = backend(MemoryStore(valid), http).checkIn(38.86, 65.78, 12f, false)
        assertTrue(result.isInside)
        assertEquals(11, result.distanceMeters)
        assertEquals("Bearer old", http.calls[0].second["Authorization"])
        assertFalse(JSONObject(http.calls[0].third!!).getBoolean("p_is_mock"))
    }

    @Test fun requestIsSentAndListed() {
        val row = """{"id":"r1","category":"repair","body":"Jo'mrak","status":"done","admin_note":null,"created_at":"2026-12-26T10:00:00+00:00","name":"Ali","floor":null,"room":null,"can_handle":false}"""
        val http = FakeHttp(HttpResponse(200, "\"r1\""), HttpResponse(200, "[$row]"))
        val backend = backend(MemoryStore(valid), http)
        backend.submitRequest("repair", "Jo'mrak")
        assertEquals("Jo'mrak", JSONObject(http.calls[0].third!!).getString("p_body"))
        val request = backend.requests().single()
        assertEquals("done", request.status)
        assertNull(request.adminNote)
        assertFalse(request.isOpen)
        assertTrue(http.calls[1].first.endsWith("/rest/v1/rpc/app_requests"))
    }

    @Test fun homeKeepsRoleAndMissingResidence() {
        val admin = """{"name":"Admin","role":"admin","dormitories":[{"id":"d1","name":"A"}],"dormitory_id":"d1","residence":null,"lead_floor":null}"""
        val leader = """{"name":"Ali","role":"leader","dormitories":[],"dormitory_id":"d1","lead_floor":1,
            "residence":{"dormitory":"A","room":"101","floor":1,"bed":2,"checkin_start":"20:00","checkin_end":"23:59"}}"""
        val backend = backend(MemoryStore(valid), FakeHttp(HttpResponse(200, admin), HttpResponse(200, leader)))
        backend.home().let {
            assertTrue(it.isAdmin)
            assertNull(it.residence)
            assertEquals("A", it.dormitories.single().name)
        }
        backend.home().let {
            assertTrue(it.isManager && !it.isAdmin)
            assertEquals(1, it.leadFloor)
            assertEquals(2, it.residence?.bed)
            assertEquals("u1", it.userId)
        }
    }

    @Test fun selectedDormitoryIsSentAndMarksAreListed() {
        val http = FakeHttp(HttpResponse(204, ""), HttpResponse(204, ""))
        val backend = backend(MemoryStore(valid), http)
        backend.markAttendance(mapOf("u2" to "excused"))
        assertTrue(JSONObject(http.calls[0].third!!).isNull("p_dormitory_id"))
        backend.dormitoryId = "d1"
        backend.saveCleanliness(listOf(ScoreInput("r1", 4, "", null)))
        assertEquals("excused", JSONObject(http.calls[0].third!!).getJSONArray("p_items").getJSONObject(0).getString("status"))
        assertEquals("d1", JSONObject(http.calls[1].third!!).getString("p_dormitory_id"))
    }

    @Test fun photoIsReadFromJsonString() {
        assertEquals("/9j/AA==", backend(MemoryStore(valid), FakeHttp(HttpResponse(200, "\"\\/9j\\/AA==\""))).photo("x"))
    }

    @Test fun searchIgnoresApostropheAndCase() {
        assertTrue(matches("yoʻldosh", "Aliyev Yo'ldosh"))
        assertTrue(matches("", null))
        assertFalse(matches("vali", "Ali", null))
    }

    @Test fun databaseErrorCodeIsKept() {
        val http = FakeHttp(HttpResponse(400, """{"code":"P0001","message":"OUTSIDE_WINDOW"}"""))
        val error = assertThrows(BackendException::class.java) { backend(MemoryStore(valid), http).checkIn(1.0, 1.0, 1f, false) }
        assertEquals("Hozir davomat vaqti emas.", errorText(error))
    }

    @Test fun expiredTokenIsRefreshedBeforeRequest() {
        val http = FakeHttp(HttpResponse(200, token), HttpResponse(200, "[]"))
        assertTrue(backend(MemoryStore(valid), http, now = 9_950).duties().isEmpty())
        assertEquals("Bearer new", http.calls[1].second["Authorization"])
    }

    @Test fun unauthorizedRequestIsRetriedOnce() {
        val store = MemoryStore(valid)
        val http = FakeHttp(HttpResponse(401, "{}"), HttpResponse(200, token), HttpResponse(200, "[$record]"))
        assertEquals(1, backend(store, http).history().size)
        assertEquals("r2", store.session?.refreshToken)
    }

    @Test fun rejectedRefreshLogsOutButServerErrorDoesNot() {
        val store = MemoryStore(valid)
        val down = FakeHttp(HttpResponse(503, ""))
        assertThrows(BackendException::class.java) { backend(store, down, now = 20_000).history() }
        assertEquals(valid, store.session)
        val rejected = FakeHttp(HttpResponse(400, """{"error_code":"refresh_token_not_found"}"""))
        val error = assertThrows(BackendException::class.java) { backend(store, rejected, now = 20_000).history() }
        assertEquals(Backend.SESSION_EXPIRED, error.code)
        assertNull(store.session)
    }

    @Test fun logoutWorksOffline() {
        val store = MemoryStore(valid)
        backend(store) { _, _, _, _ -> throw IOException() }.logout()
        assertNull(store.session)
    }
    private fun backend(store: SessionStore, http: (String, String, Map<String, String>, String?) -> HttpResponse) = backend(store, Http(http))

    @Test fun logoutDuringRefreshIsNotUndone() {
        val store = MemoryStore(valid)
        lateinit var backend: Backend
        backend = backend(store) { _, url, _, _ ->
            if ("grant_type=refresh_token" in url) backend.logout()
            HttpResponse(200, token)
        }
        val expired = valid.copy(expiresAtSeconds = 0)
        store.session = expired
        assertThrows(BackendException::class.java) { backend.history() }
        assertNull(store.session)
    }

    @Test fun datesUseTashkentTime() {
        assertEquals("2026-12-25", today(Date(1_798_140_600_000))) // 2026-12-24T19:30:00Z
        assertEquals("00:30", formatTime("2026-12-24T19:30:00.123+00:00"))
        assertEquals("2026-12-25", utcDate("2026-12-24T19:30:00.123+00:00"))
        assertEquals("5 Yanvar 2026", formatDate("2026-01-05"))
        assertEquals("26 Dekabr 2026, Shanba", formatDateLong("2026-12-26"))
        assertEquals("1 Yanvar 1970, Payshanba", formatDateLong("1970-01-01"))
        assertEquals("Avgust 2026", formatMonth("2026-08-01"))
        assertEquals("1 250 000 so'm", formatSum(1_250_000))
    }
}
