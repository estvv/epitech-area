package com.tek.area

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.preferences.OnboardingPreferences
import com.tek.area.data.repository.AuthRepository

class MainViewModelFactory(
    private val onboardingPreferences: OnboardingPreferences,
    private val authPreferences: AuthPreferences,
    private val authRepository: AuthRepository
) :
    ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(MainViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return MainViewModel(onboardingPreferences, authPreferences, authRepository) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
