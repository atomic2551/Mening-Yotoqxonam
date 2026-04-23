package com.example.meningyotoqxonam.attendance

import android.content.Context
import android.content.SharedPreferences
import org.json.JSONArray
import org.json.JSONObject
import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale

/**
 * Davomat yozuvi.
 *
 * @param date yyyy-MM-dd formatida sana
 * @param present true — yotoqxonada, false — tashqarida
 * @param distanceMeters yotoqxona markazidan masofa (metr)
 * @param timestampMillis tekshirish vaqti (UTC ms)
 */
data class AttendanceRecord(
    val date: String,
    val present: Boolean,
    val distanceMeters: Double,
    val timestampMillis: Long
)

/**
 * SharedPreferences asosida davomat tarixini saqlaydigan do'kon.
 * Har bir kun uchun faqat bitta yozuv saqlanadi (oxirgi tekshirish).
 */
class AttendanceStore(context: Context) {

    private val prefs: SharedPreferences =
        context.applicationContext.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)

    fun saveRecord(record: AttendanceRecord) {
        val all = loadAll().toMutableList()
        // Bir xil sanadagi eski yozuvni olib tashlaymiz
        all.removeAll { it.date == record.date }
        all.add(record)
        all.sortByDescending { it.date }
        persist(all)
    }

    fun loadAll(): List<AttendanceRecord> {
        val raw = prefs.getString(KEY_RECORDS, null) ?: return emptyList()
        return runCatching {
            val arr = JSONArray(raw)
            buildList {
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    add(
                        AttendanceRecord(
                            date = obj.getString("date"),
                            present = obj.getBoolean("present"),
                            distanceMeters = obj.getDouble("distanceMeters"),
                            timestampMillis = obj.getLong("timestampMillis")
                        )
                    )
                }
            }
        }.getOrDefault(emptyList())
    }

    fun todayRecord(): AttendanceRecord? {
        val today = todayDate()
        return loadAll().firstOrNull { it.date == today }
    }

    fun clearAll() {
        prefs.edit().remove(KEY_RECORDS).apply()
    }

    private fun persist(records: List<AttendanceRecord>) {
        val arr = JSONArray()
        records.take(MAX_HISTORY).forEach { record ->
            val obj = JSONObject().apply {
                put("date", record.date)
                put("present", record.present)
                put("distanceMeters", record.distanceMeters)
                put("timestampMillis", record.timestampMillis)
            }
            arr.put(obj)
        }
        prefs.edit().putString(KEY_RECORDS, arr.toString()).apply()
    }

    companion object {
        private const val PREFS_NAME = "attendance_prefs"
        private const val KEY_RECORDS = "records"
        private const val MAX_HISTORY = 60

        fun todayDate(): String {
            val fmt = SimpleDateFormat("yyyy-MM-dd", Locale.getDefault())
            return fmt.format(Date())
        }
    }
}
