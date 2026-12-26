package com.talabalar.turarjoy.ui

import java.text.SimpleDateFormat
import java.util.Date
import java.util.Locale
import java.util.TimeZone

private val TASHKENT = TimeZone.getTimeZone("Asia/Tashkent")
private val MONTHS = listOf("yan", "fev", "mar", "apr", "may", "iyn", "iyl", "avg", "sen", "okt", "noy", "dek")

fun today(now: Date = Date()): String =
    SimpleDateFormat("yyyy-MM-dd", Locale.US).apply { timeZone = TASHKENT }.format(now)

fun formatDate(iso: String): String {
    val (year, month, day) = iso.split("-").map(String::toInt)
    return "$day ${MONTHS[month - 1]} $year"
}

private fun parseUtc(utcIso: String): Date? =
    SimpleDateFormat("yyyy-MM-dd'T'HH:mm:ss", Locale.US).apply { timeZone = TimeZone.getTimeZone("UTC") }.parse(utcIso.take(19))

/** Server vaqti UTC: 2026-12-24T19:30:00.123+00:00 -> 2026-12-25 (Toshkent) */
fun utcDate(utcIso: String): String = parseUtc(utcIso)?.let(::today) ?: utcIso.take(10)

/** 2026-12-24T19:30:00.123+00:00 -> 00:30 */
fun formatTime(utcIso: String): String {
    val time = parseUtc(utcIso) ?: return ""
    return SimpleDateFormat("HH:mm", Locale.US).apply { timeZone = TASHKENT }.format(time)
}
