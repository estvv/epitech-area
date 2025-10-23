package com.tek.area.ui.home.tabs.create_area

import android.app.Application
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.Action
import com.tek.area.data.model.Reaction
import com.tek.area.data.model.ServiceActions
import com.tek.area.data.model.ServiceReactions
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AreaApi
import com.tek.area.data.preferences.AuthPreferences
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch


data class CreateAreaUiState(
    val currentStep: Int = 0, // 0: Action, 1: Reaction, 2: Summary

    // Action selection state
    val actionServices: List<ServiceActions> = emptyList(),
    val availableActions: List<Action> = emptyList(),
    val selectedActionService: String? = null,
    val selectedAction: Action? = null,
    val actionPayload: Map<String, String> = emptyMap(),

    // Reaction selection state
    val reactionServices: List<ServiceReactions> = emptyList(),
    val availableReactions: List<Reaction> = emptyList(),
    val selectedReactionService: String? = null,
    val selectedReaction: Reaction? = null,
    val reactionPayload: Map<String, String> = emptyMap(),

    // Summary state
    val areaName: String = "",
    val areaDescription: String = "",
    val isEnabledOnCreate: Boolean = true // Added this line
)

class CreateAreaViewModel(application: Application) : AndroidViewModel(application) {

    private val _uiState = MutableStateFlow(CreateAreaUiState())
    val uiState: StateFlow<CreateAreaUiState> = _uiState.asStateFlow()

    private val api = AreaApi(AuthPreferences(application))

    init {
        fetchActionsAndReactions()
    }

    private fun fetchActionsAndReactions() {
        viewModelScope.launch {
            val actionsResult = api.getActions()
            val reactionsResult = api.getReactions()

            if (actionsResult is ApiResult.Success && reactionsResult is ApiResult.Success) {
                _uiState.update {
                    it.copy(
                        actionServices = actionsResult.data,
                        reactionServices = reactionsResult.data
                    )
                }
            } else {
                // TODO: Handle error case
            }
        }
    }

    // --- Action Step Methods ---
    fun onActionServiceSelected(serviceCode: String) {
        _uiState.update { currentState ->
            val service = currentState.actionServices.find { it.service == serviceCode }
            currentState.copy(
                selectedActionService = serviceCode,
                availableActions = service?.actions ?: emptyList(),
                selectedAction = null, // Reset action selection
                actionPayload = emptyMap() // Reset payload
            )
        }
    }

    fun onActionSelected(action: Action) {
        _uiState.update {
            it.copy(
                selectedAction = action,
                // Initialize payload map with default values if they exist
                actionPayload = action.payloadSchema.properties.mapValues { (_, property) ->
                    property.default ?: ""
                }
            )
        }
    }

    fun onActionPayloadChanged(key: String, value: String) {
        _uiState.update { currentState ->
            val newPayload = currentState.actionPayload.toMutableMap()
            newPayload[key] = value
            currentState.copy(actionPayload = newPayload)
        }
    }


    // --- Reaction Step Methods ---
    fun onReactionServiceSelected(serviceCode: String) {
        _uiState.update { currentState ->
            val service = currentState.reactionServices.find { it.service == serviceCode }
            currentState.copy(
                selectedReactionService = serviceCode,
                availableReactions = service?.reactions ?: emptyList(),
                selectedReaction = null, // Reset reaction selection
                reactionPayload = emptyMap() // Reset payload
            )
        }
    }

    fun onReactionSelected(reaction: Reaction) {
        _uiState.update {
            it.copy(
                selectedReaction = reaction,
                // Initialize payload map with default values if they exist
                reactionPayload = reaction.payloadSchema.properties.mapValues { (_, property) ->
                    property.default ?: ""
                }
            )
        }
    }

    fun onReactionPayloadChanged(key: String, value: String) {
        _uiState.update { currentState ->
            val newPayload = currentState.reactionPayload.toMutableMap()
            newPayload[key] = value
            currentState.copy(reactionPayload = newPayload)
        }
    }

    // --- Summary Step Methods ---
    fun onAreaNameChange(name: String) {
        _uiState.update { it.copy(areaName = name) }
    }

    fun onAreaDescriptionChange(description: String) {
        _uiState.update { it.copy(areaDescription = description) }
    }

    // Added this function
    fun onAreaEnabledChange(isEnabled: Boolean) {
        _uiState.update { it.copy(isEnabledOnCreate = isEnabled) }
    }

    // --- Navigation Methods ---
    fun goToNextStep() {
        if (_uiState.value.currentStep < 2) {
            _uiState.update { it.copy(currentStep = it.currentStep + 1) }
        }
    }

    fun goToPreviousStep() {
        if (_uiState.value.currentStep > 0) {
            _uiState.update { it.copy(currentStep = it.currentStep - 1) }
        }
    }

    fun createArea() {
        // This is where you would make the API call.
        // For now, we just print the state.
        println("Creating AREA with state: ${_uiState.value}")
        // Here you could navigate away or.
    }
}
