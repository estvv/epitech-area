package com.tek.area.data.preferences

import android.content.Context
import android.content.SharedPreferences
import androidx.core.content.edit

class AuthPreferences(context: Context) {
    private val prefs: SharedPreferences = context.getSharedPreferences(
        "authentication_prefs",
        Context.MODE_PRIVATE
    )

    fun setUserEmail(email: String) {
        prefs.edit { putString(KEY_USER_EMAIL, email) }
    }

    fun getUserEmail(): String? {
        return prefs.getString(KEY_USER_EMAIL, null)
    }

    fun setUserPassword(password: String) {
        prefs.edit { putString(KEY_USER_PASSWORD, password) }
    }

    fun getUserPassword(): String? {
        return prefs.getString(KEY_USER_PASSWORD, null)
    }

    fun setUserToken(token: String) {
        prefs.edit { putString(KEY_USER_TOKEN, token) }
    }

    fun getUserToken(): String? {
        return prefs.getString(KEY_USER_TOKEN, null)
    }

    fun setApiBaseUrl(url: String) {
        prefs.edit { putString(KEY_API_BASE_URL, url) }
    }

    fun getApiBaseUrl(): String? {
        return prefs.getString(KEY_API_BASE_URL, null)
    }

    fun isLoggedIn(): Boolean {
        return getUserToken() != null
    }

    fun clear() {
        val baseUrl = getApiBaseUrl()
        prefs.edit {
            clear()
            if (baseUrl != null) {
                putString(KEY_API_BASE_URL, baseUrl)
            }
        }
    }

    companion object {
        private const val KEY_USER_EMAIL = "user_email"
        private const val KEY_USER_PASSWORD = "user_password"
        private const val KEY_USER_TOKEN = "user_token"
        private const val KEY_API_BASE_URL = "api_base_url"
    }
}
