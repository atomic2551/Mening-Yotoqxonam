package com.example.meningyotoqxonam.attendance

/**
 * Yotoqxona joylashuvi konfiguratsiyasi.
 *
 * Geofence markazi va radiusi shu yerda saqlanadi. Amalda bu qiymatlar
 * serverdan olinishi yoki admin panelidan sozlanishi kerak. Hozircha
 * namunali qiymat sifatida Toshkent markazi koordinatasi ishlatiladi.
 */
object DormitoryConfig {
    // Yotoqxona nomi (UI da ko'rsatiladi)
    const val NAME: String = "Toshkent Yotoqxonasi"

    // Yotoqxona markaziy koordinatasi
    const val LATITUDE: Double = 41.311081
    const val LONGITUDE: Double = 69.240562

    // Geofence radiusi (metrda). Shu radius ichida bo'lgan talaba
    // "yotoqxonada" deb hisoblanadi.
    const val RADIUS_METERS: Double = 150.0
}
