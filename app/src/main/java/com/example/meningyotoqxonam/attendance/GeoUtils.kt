package com.example.meningyotoqxonam.attendance

import kotlin.math.atan2
import kotlin.math.cos
import kotlin.math.pow
import kotlin.math.sin
import kotlin.math.sqrt

/**
 * Geografik hisob-kitoblar uchun yordamchi funksiyalar.
 * Barcha hisoblash qurilmada bajariladi — GPS koordinata serverga yuborilmaydi.
 */
object GeoUtils {
    private const val EARTH_RADIUS_METERS = 6_371_000.0

    /**
     * Haversine formulasi orqali ikki koordinata orasidagi masofani
     * metrda qaytaradi.
     */
    fun distanceMeters(
        lat1: Double,
        lon1: Double,
        lat2: Double,
        lon2: Double
    ): Double {
        val dLat = Math.toRadians(lat2 - lat1)
        val dLon = Math.toRadians(lon2 - lon1)
        val a = sin(dLat / 2).pow(2.0) +
            cos(Math.toRadians(lat1)) *
            cos(Math.toRadians(lat2)) *
            sin(dLon / 2).pow(2.0)
        val c = 2 * atan2(sqrt(a), sqrt(1 - a))
        return EARTH_RADIUS_METERS * c
    }

    /**
     * Berilgan nuqta geofence ichidami yoki yo'qmi.
     */
    fun isInside(
        userLat: Double,
        userLon: Double,
        centerLat: Double,
        centerLon: Double,
        radiusMeters: Double
    ): Boolean {
        return distanceMeters(userLat, userLon, centerLat, centerLon) <= radiusMeters
    }
}
