package com.tek.area

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.preferences.OnboardingPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.launch
import androidx.lifecycle.ViewModelProvider

sealed interface AppStartState {
    object Loading : AppStartState
    object NeedsOnboarding : AppStartState
    object NeedsAuthentication : AppStartState
    object Authenticated : AppStartState
}

class MainViewModelFactory(private val onboardingPreferences: OnboardingPreferences) : ViewModelProvider.Factory {
    override fun <T : ViewModel> create(modelClass: Class<T>): T {
        if (modelClass.isAssignableFrom(MainViewModel::class.java)) {
            @Suppress("UNCHECKED_CAST")
            return MainViewModel(onboardingPreferences) as T
        }
        throw IllegalArgumentException("Unknown ViewModel class")
    }
}

class MainViewModel(
    private val onboardingPreferences: OnboardingPreferences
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
            } else {
                _startState.value = AppStartState.NeedsAuthentication
            }
        }
    }
}