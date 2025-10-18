package com.tek.area.ui.home

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.Area
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AreaApi
import com.tek.area.data.network.ProfileApi
import com.tek.area.data.preferences.AuthPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class AreasUiState {
    object Loading : AreasUiState()
    data class Success(val areas: List<Area>) : AreasUiState()
    data class Error(val message: String) : AreasUiState()
}

data class UserInfo(val name: String, val email: String)

class HomeViewModel(application: Application) : AndroidViewModel(application) {
    private val authPreferences = AuthPreferences(application)
    private val areaApi = AreaApi(authPreferences)
    private val profileApi = ProfileApi(authPreferences)

    private val _areasState = MutableStateFlow<AreasUiState>(AreasUiState.Loading)
    val areasState: StateFlow<AreasUiState> = _areasState

    private val _userInfo = MutableStateFlow<UserInfo?>(null)
    val userInfo: StateFlow<UserInfo?> = _userInfo

    init {
        getAreas()
        loadUserInfo()
    }

    private fun loadUserInfo() {
        viewModelScope.launch {
            when (val result = profileApi.getUserInfo()) {
                is ApiResult.Success -> {
                    val user = result.data
                    _userInfo.value = UserInfo(user.name, user.email)
                }

                is ApiResult.Error -> {
                    _userInfo.value = UserInfo("User", "user@area.com")
                }
            }
        }
    }

    fun getAreas() {
        viewModelScope.launch {
            if (areasState.value !is AreasUiState.Success) {
                _areasState.value = AreasUiState.Loading
            }

            when (val result = areaApi.getAreas()) {
                is ApiResult.Success -> {
                    _areasState.value = AreasUiState.Success(result.data)
                }

                is ApiResult.Error -> {
                    if (areasState.value !is AreasUiState.Success) {
                        _areasState.value = AreasUiState.Error(result.message)
                    }
                }
            }
        }
    }

    fun toggleArea(areaId: Int, isEnabled: Boolean) {
        viewModelScope.launch {
            val currentState = _areasState.value
            if (currentState is AreasUiState.Success) {
                val updatedAreas = currentState.areas.map {
                    if (it.id == areaId) {
                        it.copy(isEnabled = isEnabled)
                    } else {
                        it
                    }
                }
                _areasState.value = AreasUiState.Success(updatedAreas)
            }

            val result = if (isEnabled) {
                areaApi.enableArea(areaId)
            } else {
                areaApi.disableArea(areaId)
            }

            if (result is ApiResult.Error) {
                getAreas()
            }
        }
    }

    fun updateProfile(name: String, email: String, password: String) {
        viewModelScope.launch {
            authPreferences.setUserEmail(email)
            authPreferences.setUserPassword(password)
            // TODO: Update user info trough API
            _userInfo.value = UserInfo(name, email)
        }
    }

    fun logout() {
        viewModelScope.launch {
            authPreferences.clear()
        }
    }
}
