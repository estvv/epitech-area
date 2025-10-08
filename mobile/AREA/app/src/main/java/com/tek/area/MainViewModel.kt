package com.tek.area

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.preferences.OnboardingPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch

sealed interface AppStartState {
    object Loading : AppStartState
    object NeedsOnboarding : AppStartState
    object NeedsAuthentication : AppStartState
    object Authenticated : AppStartState
}

class MainViewModel(
    private val onboardingPreferences: OnboardingPreferences,
    private val authPreferences: AuthPreferences
) : ViewModel() {

    private val _startState = MutableStateFlow<AppStartState>(AppStartState.Loading)
    val startState = _startState.asStateFlow()

    init {
        checkInitialState()
    }

    private fun checkInitialState() {
        viewModelScope.launch {
            if (!onboardingPreferences.isOnboardingCompleted()) {
                _startState.value = AppStartState.NeedsOnboarding
            } else if (!authPreferences.isLoggedIn()) {
                _startState.value = AppStartState.NeedsAuthentication
            } else {
                _startState.value = AppStartState.Authenticated
            }
        }
    }
}
