package com.tek.area.ui.home

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.Area
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AreaApi
import com.tek.area.data.preferences.AuthPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.launch

sealed class AreasUiState {
    object Loading : AreasUiState()
    data class Success(val areas: List<Area>) : AreasUiState()
    data class Error(val message: String) : AreasUiState()
}

class HomeViewModel(application: Application) : AndroidViewModel(application) {
    private val authPreferences = AuthPreferences(application)
    private val areaApi = AreaApi(authPreferences)

    private val _areasState = MutableStateFlow<AreasUiState>(AreasUiState.Loading)
    val areasState: StateFlow<AreasUiState> = _areasState

    init {
        getAreas()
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
            // Optimistically update the UI for a better user experience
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

            // If the API call fails, refresh the data to revert the optimistic update
            if (result is ApiResult.Error) {
                getAreas()
            }
        }
    }

    fun logout() {
        viewModelScope.launch {
            authPreferences.clear()
        }
    }
}