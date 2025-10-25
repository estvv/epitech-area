package com.tek.area

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.LoginRequest
import com.tek.area.data.model.UserData
import com.tek.area.data.network.ApiResult
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.preferences.OnboardingPreferences
import com.tek.area.data.repository.AuthRepository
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
    private val authPreferences: AuthPreferences,
    private val authRepository: AuthRepository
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
                val email = authPreferences.getUserEmail()
                val password = authPreferences.getUserPassword()

                val baseUrl = authPreferences.getApiBaseUrl() ?: BuildConfig.API_BASE_URL

                if (email == null || password == null) {
                    authPreferences.clear() // Logout
                    _startState.value = AppStartState.NeedsAuthentication
                } else {
                    val result = authRepository.login(
                        baseUrl,
                        LoginRequest(email, password),
                        UserData(email, password)
                    )

                    when (result) {
                        is ApiResult.Success -> {
                            _startState.value = AppStartState.Authenticated
                        }

                        is ApiResult.Error -> {
                            authPreferences.clear() // Logout
                            _startState.value = AppStartState.NeedsAuthentication
                        }
                    }
                }
            }
        }
    }
}
