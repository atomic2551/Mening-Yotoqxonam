package com.talabalar.turarjoy.ui

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private val TASHKENT = TimeZone.getTimeZone("Asia/Tashkent")
private val UTC = TimeZone.getTimeZone("UTC")
private val MONTHS = listOf(
    "Yanvar", "Fevral", "Mart", "Aprel", "May", "Iyun", "Iyul", "Avgust", "Sentabr", "Oktabr", "Noyabr", "Dekabr",
)
private val WEEKDAYS = listOf("Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba", "Yakshanba")

fun today(now: Date = Date()): String =
    SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { timeZone = TASHKENT }.format(now)

/** 2026-01-05 -> 5 Yanvar 2026 */
fun formatDate(iso: String): String {
    val (year, month, day) = iso.split("-").map(String::toInt)
    return "$day ${MONTHS[month - 1]} $year"
}

/** 2026-12-26 -> 26 Dekabr 2026, Shanba */
fun formatDateLong(iso: String): String {
    val date = SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { timeZone = UTC }.parse(iso) ?: return iso
    // 1970-01-01 payshanba edi.
    return formatDate(iso) + ", " + WEEKDAYS[((date.time / 86_400_000L + 3) % 7).toInt()]
}

/** 2026-08-01 -> Avgust 2026 */
fun formatMonth(iso: String): String = formatDate(iso).substringAfter(' ')

/** 1250000 -> 1 250 000 so'm */
fun formatSum(amount: Long): String = String.format(Locale.US, "%,d", amount).replace(',', ' ') + " so'm"

private fun parseUtc(utcIso: String): Date? =
    SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).apply { timeZone = UTC }.parse(utcIso.take(19))

/** Server vaqti UTC: 2026-12-24T19:30:00.123+00:00 -> 2026-12-25 (Toshkent) */
fun utcDate(utcIso: String): String = parseUtc(utcIso)?.let(::today) ?: utcIso.take(10)

/** 2026-12-24T19:30:00.123+00:00 -> 00:30 */
fun formatTime(utcIso: String): String {
    val time = parseUtc(utcIso) ?: return ""
    return SimpleDateFormat("HH:mm", Locale.US).apply { timeZone = TASHKENT }.format(time)
}

/** Qidiruvda o' ning turli yozilishi va katta-kichik harf farq qilmaydi. */
fun matches(query: String, vararg fields: String?): Boolean {
    fun plain(text: String) = text.lowercase().replace(Regex("[‘ʻ`’ʼ]"), "'").replace(" ", "")
    val needle = plain(query)
    return needle.isEmpty() || fields.any { it != null && needle in plain(it) }
}
