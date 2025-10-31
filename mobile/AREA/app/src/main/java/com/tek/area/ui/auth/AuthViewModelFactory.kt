package com.tek.area.ui.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.repository.AuthRepository

class AuthViewModelFactory(
    private val repository: AuthRepository,
    private val authPreferences: AuthPreferences
) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(AuthViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return AuthViewModel(repository, authPreferences) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
