package com.talabalar.turarjoy.data

import org.json.JSONArray
import org.json.JSONObject

data class Dormitory(val id: String, val name: String)
data class Residence(val dormitory: String, val room: String, val floor: Int, val bed: Int?, val checkInStart: String, val checkInEnd: String)

/** [role]: admin, leader (qavat sardori) yoki student. */
data class Home(
    val userId: String, val name: String, val role: String, val dormitories: List<Dormitory>,
    val dormitoryId: String?, val residence: Residence?, val leadFloor: Int?,
) {
    val isAdmin get() = role == "admin"
    val isManager get() = role != "student"
}

data class FloorInfo(
    val floor: Int, val rooms: Int, val residents: Int, val debt: Long, val paid: Long,
    val dutyRoom: String?, val dutyDone: Boolean, val leader: String?,
)
data class Overview(val openRequests: Int, val cleanScore: Double?, val floors: List<FloorInfo>)

/** [status]: present, absent, excused, missing. [manual]: GPS emas, qo'lda belgilangan. */
data class Resident(
    val userId: String, val name: String, val phone: String?, val floor: Int, val room: String,
    val bed: Int?, val status: String, val manual: Boolean,
)
data class Charge(val userId: String, val name: String, val floor: Int, val room: String, val month: String, val amount: Long, val paid: Boolean)
data class Charges(val paidSum: Long, val paidCount: Int, val debtSum: Long, val debtCount: Int, val items: List<Charge>)
data class Duty(
    val id: String, val date: String, val floor: Int, val room: String, val done: Boolean, val today: Boolean,
    val mine: Boolean, val report: String?, val reportedBy: String?, val hasPhoto: Boolean,
)
data class RoomScore(val roomId: String, val floor: Int, val room: String, val id: String?, val score: Int?, val comment: String?, val hasPhoto: Boolean)
data class ScoreInput(val roomId: String, val score: Int, val comment: String, val photo: String?)
data class ServiceRequest(
    val id: String, val category: String, val body: String, val status: String, val adminNote: String?, val createdAt: String,
    val name: String, val floor: Int?, val room: String?, val canHandle: Boolean,
) {
    val isOpen get() = status == "new" || status == "in_progress"
}
data class Notice(val id: String, val type: String, val title: String, val message: String, val createdAt: String, val read: Boolean)
data class Attendance(val date: String, val isInside: Boolean, val excused: Boolean, val distanceMeters: Int?, val checkedAt: String)

private fun JSONObject.text(key: String): String? = if (isNull(key)) null else getString(key)
private fun JSONObject.number(key: String): Int? = if (isNull(key)) null else getInt(key)
internal fun <T> JSONArray.map(transform: (JSONObject) -> T): List<T> = List(length()) { transform(getJSONObject(it)) }

internal fun parseHome(userId: String, json: JSONObject) = Home(
    userId = userId,
    name = json.getString("name"),
    role = json.getString("role"),
    dormitories = json.getJSONArray("dormitories").map { Dormitory(it.getString("id"), it.getString("name")) },
    dormitoryId = json.text("dormitory_id"),
    residence = if (json.isNull("residence")) null else json.getJSONObject("residence").let {
        Residence(it.getString("dormitory"), it.getString("room"), it.getInt("floor"), it.number("bed"), it.getString("checkin_start"), it.getString("checkin_end"))
    },
    leadFloor = json.number("lead_floor"),
)

internal fun parseOverview(json: JSONObject) = Overview(
    openRequests = json.getInt("open_requests"),
    cleanScore = if (json.isNull("clean_score")) null else json.getDouble("clean_score"),
    floors = json.getJSONArray("floors").map {
        FloorInfo(
            it.getInt("floor"), it.getInt("rooms"), it.getInt("residents"), it.getLong("debt"), it.getLong("paid"),
            it.text("duty_room"), it.getBoolean("duty_done"), it.text("leader"),
        )
    },
)

internal fun parseResident(json: JSONObject) = Resident(
    json.getString("user_id"), json.getString("name"), json.text("phone"), json.getInt("floor"), json.getString("room"),
    json.number("bed"), json.getString("status"), json.getBoolean("manual"),
)

internal fun parseCharges(json: JSONObject) = Charges(
    json.getLong("paid_sum"), json.getInt("paid_count"), json.getLong("debt_sum"), json.getInt("debt_count"),
    json.getJSONArray("items").map {
        Charge(
            it.getString("user_id"), it.getString("name"), it.getInt("floor"), it.getString("room"),
            it.getString("month"), it.getLong("amount"), it.getBoolean("paid"),
        )
    },
)

internal fun parseDuty(json: JSONObject) = Duty(
    json.getString("id"), json.getString("date"), json.getInt("floor"), json.getString("room"), json.getBoolean("done"),
    json.getBoolean("today"), json.getBoolean("mine"), json.text("report"), json.text("reported_by"), json.getBoolean("has_photo"),
)

internal fun parseRoomScore(json: JSONObject) = RoomScore(
    json.getString("room_id"), json.getInt("floor"), json.getString("room"), json.text("id"), json.number("score"),
    json.text("comment"), json.getBoolean("has_photo"),
)

internal fun parseRequest(json: JSONObject) = ServiceRequest(
    json.getString("id"), json.getString("category"), json.getString("body"), json.getString("status"), json.text("admin_note"),
    json.getString("created_at"), json.getString("name"), json.number("floor"), json.text("room"), json.getBoolean("can_handle"),
)

internal fun parseNotice(json: JSONObject) = Notice(
    json.getString("id"), json.getString("type"), json.getString("title"), json.getString("message"),
    json.getString("created_at"), json.getBoolean("read"),
)

internal fun parseAttendance(json: JSONObject) = Attendance(
    date = json.getString("date"),
    isInside = json.getBoolean("is_inside"),
    excused = json.optBoolean("excused"),
    distanceMeters = json.number("distance_m"),
    checkedAt = json.getString("checked_at"),
)
