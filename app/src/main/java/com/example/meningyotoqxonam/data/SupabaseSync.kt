package com.example.meningyotoqxonam.data

import android.content.Context
import com.example.meningyotoqxonam.attendance.AttendanceRecord
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

/**
 * Davomat yozuvini Supabase'dagi attendance_records jadvaliga yuboradi.
 * PostgREST upsert (on_conflict=user_id,date) orqali — bitta kunda faqat
 * bitta yozuv saqlanadi, qayta tekshirish eskisini yangilaydi.
 */
object SupabaseSync {

    data class SyncResult(val success: Boolean, val message: String)

    suspend fun pushAttendance(
        context: Context,
        record: AttendanceRecord,
    ): SyncResult = withContext(Dispatchers.IO) {
        val token = SupabaseConfig.accessToken(context)
        val userId = SupabaseConfig.userId(context)
        if (token == null || userId == null) {
            return@withContext SyncResult(false, "Login qilinmagan")
        }

        try {
            val url = URL(
                "${SupabaseConfig.URL}/rest/v1/attendance_records" +
                    "?on_conflict=user_id,date"
            )
            val conn = (url.openConnection() as HttpURLConnection).apply {
                requestMethod = "POST"
                doOutput = true
                setRequestProperty("Content-Type", "application/json")
                setRequestProperty("apikey", SupabaseConfig.ANON_KEY)
                setRequestProperty("Authorization", "Bearer $token")
                setRequestProperty("Prefer", "resolution=merge-duplicates,return=minimal")
                connectTimeout = 10_000
                readTimeout = 10_000
            }

            val isoDate = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply {
                timeZone = TimeZone.getDefault()
            }.format(Date(record.timestampMillis))

            val checkedAtIso = SimpleDateFormat(
                "yyyy-MM-dd'T'HH:mm:ss.SSS'Z'",
                Locale.US
            ).apply { timeZone = TimeZone.getTimeZone("UTC") }
                .format(Date(record.timestampMillis))

            val body = JSONObject()
                .put("user_id", userId)
                .put("date", isoDate)
                .put("status", if (record.present) "present" else "absent")
                .put("distance_m", record.distanceMeters.toInt())
                .put("checked_at", checkedAtIso)
                .toString()

            conn.outputStream.use { it.write(body.toByteArray()) }

            val code = conn.responseCode
            if (code in 200..299) {
                SyncResult(true, "Saytga yuborildi")
            } else {
                val err = conn.errorStream?.bufferedReader()?.use { it.readText() } ?: ""
                SyncResult(false, "Server xatoligi: $code $err")
            }
        } catch (e: Exception) {
            SyncResult(false, e.message ?: "Internetga ulanishda xatolik")
        }
    }
}
