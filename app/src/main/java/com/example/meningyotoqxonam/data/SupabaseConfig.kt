package com.example.meningyotoqxonam.data

import android.content.Context
import android.content.SharedPreferences

/**
 * Supabase loyihangiz URL va anon key'ini shu yerga qo'ying.
 * Bu qiymatlarni Vercel loyihangizdagi NEXT_PUBLIC_SUPABASE_URL va
 * NEXT_PUBLIC_SUPABASE_ANON_KEY env var'laridan oling.
 */
object SupabaseConfig {
    // TODO: O'zingizning qiymatlaringiz bilan almashtiring
    const val URL: String = "https://YOUR-PROJECT.supabase.co"
    const val ANON_KEY: String = "YOUR-ANON-KEY"

    private const val PREFS = "supabase_session"
    private const val KEY_ACCESS_TOKEN = "access_token"
    private const val KEY_REFRESH_TOKEN = "refresh_token"
    private const val KEY_USER_ID = "user_id"
    private const val KEY_EMAIL = "email"

    private fun prefs(context: Context): SharedPreferences =
        context.getSharedPreferences(PREFS, Context.MODE_PRIVATE)

    fun saveSession(
        context: Context,
        accessToken: String,
        refreshToken: String,
        userId: String,
        email: String,
    ) {
        prefs(context).edit()
            .putString(KEY_ACCESS_TOKEN, accessToken)
            .putString(KEY_REFRESH_TOKEN, refreshToken)
            .putString(KEY_USER_ID, userId)
            .putString(KEY_EMAIL, email)
            .apply()
    }

    fun clearSession(context: Context) {
        prefs(context).edit().clear().apply()
    }

    fun accessToken(context: Context): String? = prefs(context).getString(KEY_ACCESS_TOKEN, null)
    fun userId(context: Context): String? = prefs(context).getString(KEY_USER_ID, null)
    fun email(context: Context): String? = prefs(context).getString(KEY_EMAIL, null)
    fun isLoggedIn(context: Context): Boolean = accessToken(context) != null
}
