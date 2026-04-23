package com.example.meningyotoqxonam.data

import android.content.Context
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.withContext
import org.json.JSONObject
import java.net.HttpURLConnection
import java.net.URL

sealed interface AuthResult {
    data class Success(val userId: String, val email: String) : AuthResult
    data class Error(val message: String) : AuthResult
}

/**
 * Supabase Auth bilan email/password orqali login qilish.
 * Ma'lumot GoTrue REST API orqali yuboriladi.
 */
object SupabaseAuth {

    suspend fun signIn(context: Context, email: String, password: String): AuthResult =
        withContext(Dispatchers.IO) {
            try {
                val url = URL("${SupabaseConfig.URL}/auth/v1/token?grant_type=password")
                val conn = (url.openConnection() as HttpURLConnection).apply {
                    requestMethod = "POST"
                    doOutput = true
                    setRequestProperty("Content-Type", "application/json")
                    setRequestProperty("apikey", SupabaseConfig.ANON_KEY)
                    connectTimeout = 10_000
                    readTimeout = 10_000
                }

                val body = JSONObject()
                    .put("email", email)
                    .put("password", password)
                    .toString()

                conn.outputStream.use { it.write(body.toByteArray()) }

                val code = conn.responseCode
                val stream = if (code in 200..299) conn.inputStream else conn.errorStream
                val response = stream.bufferedReader().use { it.readText() }

                if (code !in 200..299) {
                    val msg = try {
                        JSONObject(response).optString("error_description")
                            .ifEmpty { JSONObject(response).optString("msg") }
                            .ifEmpty { "Xatolik: $code" }
                    } catch (_: Exception) {
                        "Xatolik: $code"
                    }
                    return@withContext AuthResult.Error(msg)
                }

                val json = JSONObject(response)
                val accessToken = json.getString("access_token")
                val refreshToken = json.optString("refresh_token", "")
                val user = json.getJSONObject("user")
                val userId = user.getString("id")
                val userEmail = user.optString("email", email)

                SupabaseConfig.saveSession(context, accessToken, refreshToken, userId, userEmail)
                AuthResult.Success(userId, userEmail)
            } catch (e: Exception) {
                AuthResult.Error(e.message ?: "Internetga ulanishda xatolik")
            }
        }

    fun signOut(context: Context) {
        SupabaseConfig.clearSession(context)
    }
}
