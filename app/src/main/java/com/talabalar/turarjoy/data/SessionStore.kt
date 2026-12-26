package com.talabalar.turarjoy.data

import android.content.Context

data class Session(val accessToken: String, val refreshToken: String, val userId: String, val expiresAtSeconds: Long)

interface SessionStore {
    fun load(): Session?
    fun save(session: Session?)
}

/** Ilovaning yopiq xotirasi; zaxira nusxaga tushmaydi (manifestga qarang). */
class PrefsSessionStore(context: Context) : SessionStore {
    private val prefs = context.applicationContext.getSharedPreferences("session", Context.MODE_PRIVATE)

    override fun load(): Session? {
        return Session(
            accessToken = prefs.getString("access", null) ?: return null,
            refreshToken = prefs.getString("refresh", null) ?: return null,
            userId = prefs.getString("user", null) ?: return null,
            expiresAtSeconds = prefs.getLong("expires", 0),
        )
    }

    override fun save(session: Session?) {
        val editor = prefs.edit().clear()
        if (session != null) {
            editor.putString("access", session.accessToken)
                .putString("refresh", session.refreshToken)
                .putString("user", session.userId)
                .putLong("expires", session.expiresAtSeconds)
        }
        // Refresh token bir martalik: jarayon to'xtasa ham yangisi diskda bo'lishi shart.
        editor.commit()
    }
}
