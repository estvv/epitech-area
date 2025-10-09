package com.tek.area

import androidx.lifecycle.ViewModel
import androidx.lifecycle.ViewModelProvider
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.preferences.OnboardingPreferences

class MainViewModelFactory(
    private val onboardingPreferences: OnboardingPreferences,
    private val authPreferences: AuthPreferences
) :
    ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(MainViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return MainViewModel(onboardingPreferences, authPreferences) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}
