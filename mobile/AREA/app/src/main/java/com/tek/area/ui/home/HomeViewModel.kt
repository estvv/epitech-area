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
            // Only show the loading indicator if we don't already have data to display.
            // This prevents the "flash" when returning to the tab.
            if (areasState.value !is AreasUiState.Success) {
                _areasState.value = AreasUiState.Loading
            }

            when (val result = areaApi.getAreas()) {
                is ApiResult.Success -> {
                    _areasState.value = AreasUiState.Success(result.data)
                }
                is ApiResult.Error -> {
                    // Keep showing the old data on error if we have it, otherwise show the error.
                    if (areasState.value !is AreasUiState.Success) {
                        _areasState.value = AreasUiState.Error(result.message)
                    }
                }
            }
        }
    }
}