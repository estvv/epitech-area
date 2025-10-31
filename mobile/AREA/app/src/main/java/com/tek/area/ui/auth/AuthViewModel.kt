package com.tek.area.ui.auth

import androidx.lifecycle.ViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.BuildConfig
import com.tek.area.data.model.LoginRequest
import com.tek.area.data.model.RegisterRequest
import com.tek.area.data.model.UserData
import com.tek.area.data.network.ApiResult
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.repository.AuthRepository
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch

sealed interface AuthUiState {
    object Idle : AuthUiState
    object Loading : AuthUiState
    data class Error(val message: String) : AuthUiState
    object Success : AuthUiState
    object RegisterSuccess : AuthUiState
    object ForgotPasswordSuccess : AuthUiState
}

class AuthViewModel(
    private val repository: AuthRepository,
    private val authPreferences: AuthPreferences
) : ViewModel() {

    private val _uiState = MutableStateFlow<AuthUiState>(AuthUiState.Idle)
    val uiState = _uiState.asStateFlow()

    private val _apiBaseUrl =
        MutableStateFlow(authPreferences.getApiBaseUrl() ?: BuildConfig.API_BASE_URL)
    val apiBaseUrl = _apiBaseUrl.asStateFlow()

    fun onApiBaseUrlChanged(url: String) {
        _apiBaseUrl.value = url.removeSuffix("/")
        authPreferences.setApiBaseUrl(_apiBaseUrl.value)
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { AuthUiState.Loading }
            val currentBaseUrl = _apiBaseUrl.value

            when (val validationResult = repository.validateServer(currentBaseUrl)) {
                is ApiResult.Success -> {
                    val result = repository.login(
                        currentBaseUrl,
                        LoginRequest(email, password),
                        UserData(email, password)
                    )
                    _uiState.update {
                        when (result) {
                            is ApiResult.Success -> AuthUiState.Success
                            is ApiResult.Error -> AuthUiState.Error(result.message)
                        }
                    }
                }

                is ApiResult.Error -> {
                    _uiState.update { AuthUiState.Error("Invalid server URL: ${validationResult.message}") }
                }
            }
        }
    }

    fun register(name: String, email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { AuthUiState.Loading }
            val currentBaseUrl = _apiBaseUrl.value

            when (val validationResult = repository.validateServer(currentBaseUrl)) {
                is ApiResult.Success -> {
                    val result = repository.register(
                        currentBaseUrl,
                        RegisterRequest(name, email, password)
                    )
                    _uiState.update {
                        when (result) {
                            is ApiResult.Success -> AuthUiState.RegisterSuccess
                            is ApiResult.Error -> AuthUiState.Error(result.message)
                        }
                    }
                }

                is ApiResult.Error -> {
                    _uiState.update { AuthUiState.Error("Invalid server URL: ${validationResult.message}") }
                }
            }
        }
    }

    fun forgotPassword(email: String) {
        viewModelScope.launch {
            _uiState.update { AuthUiState.Loading }
            val currentBaseUrl = _apiBaseUrl.value

            val result = repository.forgotPassword(currentBaseUrl, email)
            _uiState.update {
                when (result) {
                    is ApiResult.Success -> AuthUiState.ForgotPasswordSuccess
                    is ApiResult.Error -> AuthUiState.Error(result.message)
                }
            }
        }
    }

    fun resetState() {
        _uiState.update { AuthUiState.Idle }
    }
}