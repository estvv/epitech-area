package com.tek.area.ui.home

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.Area
import com.tek.area.data.model.UserServiceStatus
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

sealed interface ServiceUpdateState {
    object Idle : ServiceUpdateState
    object Loading : ServiceUpdateState
    data class Success(val message: String) : ServiceUpdateState
    data class Error(val message: String) : ServiceUpdateState
}

sealed interface ProfileUpdateState {
    object Idle : ProfileUpdateState
    object Loading : ProfileUpdateState
    object Success : ProfileUpdateState
    data class Error(val message: String) : ProfileUpdateState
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

    private val _profileUpdateState =
        MutableStateFlow<ProfileUpdateState>(ProfileUpdateState.Idle)
    val profileUpdateState: StateFlow<ProfileUpdateState> = _profileUpdateState

    private val _servicesState =
        MutableStateFlow<ApiResult<List<UserServiceStatus>>>(ApiResult.Error("Loading..."))
    val servicesState: StateFlow<ApiResult<List<UserServiceStatus>>> = _servicesState

    private val _serviceUpdateState =
        MutableStateFlow<ServiceUpdateState>(ServiceUpdateState.Idle)
    val serviceUpdateState: StateFlow<ServiceUpdateState> = _serviceUpdateState

    init {
        getAreas()
        loadUserInfo()
        fetchUserServices()
    }

    private fun loadUserInfo() {
        viewModelScope.launch {
            when (val result = profileApi.getUserInfo()) {
                is ApiResult.Success -> {
                    val user = result.data
                    _userInfo.value = UserInfo(user.name, user.email)
                }

                is ApiResult.Error -> {
                    val savedEmail = authPreferences.getUserEmail() ?: "user@area.com"
                    _userInfo.value = UserInfo("User", savedEmail)
                }
            }
        }
    }

    fun getAreas() {
        viewModelScope.launch {
            if (areasState.value !is AreasUiState.Success) {
                _areasState.value = AreasUiState.Loading
            }

            when (val basicAreasResult = areaApi.getAreas()) {
                is ApiResult.Success -> {
                    val detailedAreas = mutableListOf<Area>()

                    for (basicArea in basicAreasResult.data) {
                        when (val detailsResult = areaApi.getAreaDetails(basicArea.id)) {
                            is ApiResult.Success -> {
                                val detailedArea = detailsResult.data.area.copy(
                                    actions = detailsResult.data.actions,
                                    reactions = detailsResult.data.reactions
                                )
                                detailedAreas.add(detailedArea)
                            }

                            is ApiResult.Error -> {
                                detailedAreas.add(basicArea)
                            }
                        }
                    }
                    _areasState.value = AreasUiState.Success(detailedAreas)
                }

                is ApiResult.Error -> {
                    if (areasState.value !is AreasUiState.Success) {
                        _areasState.value = AreasUiState.Error(basicAreasResult.message)
                    }
                }
            }
        }
    }

    private fun fetchUserServices() {
        viewModelScope.launch {
            _servicesState.value = ApiResult.Error("Loading...")
            _servicesState.value = profileApi.getUserServices()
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

    fun deleteArea(area: Area) {
        viewModelScope.launch {
            area.actions.forEach { action ->
                val actionResult = areaApi.deleteAreaAction(area.id, action.id)
                if (actionResult is ApiResult.Error) {
                    getAreas()
                    return@launch
                }
            }

            area.reactions.forEach { reaction ->
                val reactionResult = areaApi.deleteAreaReaction(area.id, reaction.id)
                if (reactionResult is ApiResult.Error) {
                    getAreas()
                    return@launch
                }
            }

            val areaResult = areaApi.deleteArea(area.id)
            if (areaResult is ApiResult.Error) {
                getAreas()
                return@launch
            }

            val currentState = _areasState.value
            if (currentState is AreasUiState.Success) {
                _areasState.value = AreasUiState.Success(
                    currentState.areas.filter { it.id != area.id }
                )
            }
        }
    }

    fun updateProfile(name: String, password: String) {
        viewModelScope.launch {
            _profileUpdateState.value = ProfileUpdateState.Loading
            when (val result = profileApi.updateUserProfile(name, password)) {
                is ApiResult.Success -> {
                    val user = result.data.user
                    _userInfo.value = UserInfo(user.name, user.email)

                    if (password.isNotBlank()) {
                        authPreferences.setUserPassword(password)
                    }
                    authPreferences.setUserEmail(user.email)

                    _profileUpdateState.value = ProfileUpdateState.Success
                }

                is ApiResult.Error -> {
                    _profileUpdateState.value = ProfileUpdateState.Error(result.message)
                }
            }
        }
    }

    fun clearProfileUpdateState() {
        _profileUpdateState.value = ProfileUpdateState.Idle
    }

    fun saveApiKey(serviceCode: String, apiKey: String) {
        viewModelScope.launch {
            _serviceUpdateState.value = ServiceUpdateState.Loading
            when (val result = profileApi.saveApiKey(serviceCode, apiKey)) {
                is ApiResult.Success -> {
                    _serviceUpdateState.value =
                        ServiceUpdateState.Success("Service connected successfully")
                    fetchUserServices()
                }

                is ApiResult.Error -> {
                    _serviceUpdateState.value = ServiceUpdateState.Error(result.message)
                }
            }
        }
    }

    fun disconnectService(serviceCode: String) {
        viewModelScope.launch {
            _serviceUpdateState.value = ServiceUpdateState.Loading
            when (val result = profileApi.disconnectService(serviceCode)) {
                is ApiResult.Success -> {
                    _serviceUpdateState.value =
                        ServiceUpdateState.Success("service_disconnect_success")
                    fetchUserServices()
                }

                is ApiResult.Error -> {
                    _serviceUpdateState.value = ServiceUpdateState.Error(result.message)
                }
            }
        }
    }

    fun clearServiceUpdateState() {
        _serviceUpdateState.value = ServiceUpdateState.Idle
    }

    fun logout() {
        viewModelScope.launch {
            authPreferences.clear()
        }
    }
}
