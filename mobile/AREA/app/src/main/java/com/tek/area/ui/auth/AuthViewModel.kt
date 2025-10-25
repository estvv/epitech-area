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
        _apiBaseUrl.value = url
        authPreferences.setApiBaseUrl(url)
    }

    fun login(email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { AuthUiState.Loading }
            val result = repository.login(
                _apiBaseUrl.value,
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
    }

    fun register(name: String, email: String, password: String) {
        viewModelScope.launch {
            _uiState.update { AuthUiState.Loading }
            val result = repository.register(
                _apiBaseUrl.value,
                RegisterRequest(name, email, password),
                UserData(email, password)
            )
            _uiState.update {
                when (result) {
                    is ApiResult.Success -> AuthUiState.Success
                    is ApiResult.Error -> AuthUiState.Error(result.message)
                }
            }
        }
    }

    fun resetState() {
        _uiState.update { AuthUiState.Idle }
    }
}
