package com.tek.area.ui.edit_area

import android.app.Application
import android.util.Log
import androidx.lifecycle.AndroidViewModel
import androidx.lifecycle.SavedStateHandle
import androidx.lifecycle.viewModelScope
import com.tek.area.data.model.Action
import com.tek.area.data.model.Area
import com.tek.area.data.model.Reaction
import com.tek.area.data.model.Schema
import com.tek.area.data.model.UpdateActionRequest
import com.tek.area.data.model.UpdateAreaRequest
import com.tek.area.data.model.UpdateReactionRequest
import com.tek.area.data.network.ApiResult
import com.tek.area.data.network.AreaApi
import com.tek.area.data.preferences.AuthPreferences
import kotlinx.coroutines.async
import kotlinx.coroutines.coroutineScope
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update
import kotlinx.coroutines.launch
import kotlinx.serialization.json.JsonElement
import kotlinx.serialization.json.JsonPrimitive

data class EditAreaUiState(
    val originalArea: Area? = null,
    val actionDetails: com.tek.area.data.model.ActionDetails? = null,
    val reactionDetails: com.tek.area.data.model.ReactionDetails? = null,
    val actionSchema: Schema? = null,
    val reactionSchema: Schema? = null,

    val areaName: String = "",
    val areaDescription: String = "",
    val isEnabled: Boolean = true,
    val actionPayload: Map<String, String> = emptyMap(),
    val reactionPayload: Map<String, String> = emptyMap(),

    val isLoading: Boolean = true,
    val isSaving: Boolean = false,
    val error: String? = null,
    val saveSuccess: Boolean = false
)

class EditAreaViewModel(
    application: Application,
    savedStateHandle: SavedStateHandle
) : AndroidViewModel(application) {

    private val areaId: Int =
        checkNotNull(savedStateHandle["areaId"]) { "areaId not found in arguments" }
    private val api = AreaApi(AuthPreferences(application))

    private val _uiState = MutableStateFlow(EditAreaUiState())
    val uiState: StateFlow<EditAreaUiState> = _uiState.asStateFlow()

    private var actionCatalog: List<Action> = emptyList()
    private var reactionCatalog: List<Reaction> = emptyList()

    init {
        loadCatalogsAndDetails()
    }

    private fun loadCatalogsAndDetails() {
        viewModelScope.launch {
            _uiState.update { it.copy(isLoading = true, error = null) }

            val catalogsFetched = fetchCatalogs()
            if (!catalogsFetched) {
                _uiState.update {
                    it.copy(
                        isLoading = false,
                        error = "Failed to load Action/Reaction definitions."
                    )
                }
                return@launch
            }

            when (val detailsResult = api.getAreaDetails(areaId)) {
                is ApiResult.Success -> {
                    val areaData = detailsResult.data.area
                    val action = detailsResult.data.actions.firstOrNull()
                    val reaction = detailsResult.data.reactions.firstOrNull()

                    val fetchedActionSchema =
                        actionCatalog.find { it.code == action?.actionCode }?.payloadSchema
                    val fetchedReactionSchema =
                        reactionCatalog.find { it.code == reaction?.reactionCode }?.payloadSchema

                    Log.d(
                        "EditAreaVM",
                        "Action Schema Found: ${fetchedActionSchema != null} for ${action?.actionCode}"
                    )
                    Log.d(
                        "EditAreaVM",
                        "Reaction Schema Found: ${fetchedReactionSchema != null} for ${reaction?.reactionCode}"
                    )

                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            originalArea = areaData,
                            actionDetails = action,
                            reactionDetails = reaction,
                            actionSchema = fetchedActionSchema,
                            reactionSchema = fetchedReactionSchema,
                            areaName = areaData.name,
                            areaDescription = areaData.description,
                            isEnabled = areaData.isEnabled,
                            actionPayload = action?.payload?.mapValues { (_, v) ->
                                extractStringValue(
                                    v
                                )
                            }
                                ?: fetchedActionSchema?.properties?.mapValues { (_, p) ->
                                    p.default ?: ""
                                } ?: emptyMap(),
                            reactionPayload = reaction?.payload?.mapValues { (_, v) ->
                                extractStringValue(
                                    v
                                )
                            }
                                ?: fetchedReactionSchema?.properties?.mapValues { (_, p) ->
                                    p.default ?: ""
                                } ?: emptyMap()
                        )
                    }
                }

                is ApiResult.Error -> {
                    _uiState.update {
                        it.copy(
                            isLoading = false,
                            error = "Failed to load AREA details: ${detailsResult.message}"
                        )
                    }
                }
            }
        }
    }

    private suspend fun fetchCatalogs(): Boolean = coroutineScope {
        val actionsDeferred = async { api.getActions() }
        val reactionsDeferred = async { api.getReactions() }

        val actionsResult = actionsDeferred.await()
        val reactionsResult = reactionsDeferred.await()

        var success = true
        if (actionsResult is ApiResult.Success) {
            actionCatalog = actionsResult.data.flatMap { it.actions }
        } else {
            Log.e(
                "EditAreaVM",
                "Failed to fetch actions catalog: ${(actionsResult as? ApiResult.Error)?.message}"
            )
            success = false
        }
        if (reactionsResult is ApiResult.Success) {
            reactionCatalog = reactionsResult.data.flatMap { it.reactions }
        } else {
            Log.e(
                "EditAreaVM",
                "Failed to fetch reactions catalog: ${(reactionsResult as? ApiResult.Error)?.message}"
            )
            success = false
        }
        success
    }

    private fun extractStringValue(jsonElement: JsonElement): String {
        return when (jsonElement) {
            is JsonPrimitive -> if (jsonElement.isString) jsonElement.content else jsonElement.toString()
            else -> jsonElement.toString()
        }
    }

    fun onAreaNameChange(name: String) {
        _uiState.update { it.copy(areaName = name) }
    }

    fun onAreaDescriptionChange(description: String) {
        _uiState.update { it.copy(areaDescription = description) }
    }

    fun onAreaEnabledChange(isEnabled: Boolean) {
        _uiState.update { it.copy(isEnabled = isEnabled) }
    }

    fun onActionPayloadChanged(key: String, value: String) {
        _uiState.update { currentState ->
            currentState.copy(actionPayload = currentState.actionPayload + (key to value))
        }
    }

    fun onReactionPayloadChanged(key: String, value: String) {
        _uiState.update { currentState ->
            currentState.copy(reactionPayload = currentState.reactionPayload + (key to value))
        }
    }

    fun arePayloadsValid(): Boolean {
        val state = _uiState.value
        val actionValid =
            state.actionSchema?.required?.all { state.actionPayload[it]?.isNotBlank() == true }
                ?: true
        val reactionValid =
            state.reactionSchema?.required?.all { state.reactionPayload[it]?.isNotBlank() == true }
                ?: true
        return actionValid && reactionValid
    }

    private fun preparePayload(
        payloadMap: Map<String, String>,
        schema: Schema?
    ): Map<String, JsonElement> {
        if (schema == null) return emptyMap()
        return payloadMap.mapValues { (key, value) ->
            val propertyType = schema.properties[key]?.type
            try {
                when (propertyType) {
                    "number" -> JsonPrimitive(value.toIntOrNull())
                    "boolean" -> JsonPrimitive(value.toBooleanStrictOrNull())
                    else -> JsonPrimitive(value)
                }
            } catch (_: Exception) {
                Log.w(
                    "EditAreaVM",
                    "Payload conversion error for key '$key', value '$value', type '$propertyType'. Sending as string."
                )
                JsonPrimitive(value)
            }
        }
    }

    fun saveChanges() {
        val originalArea = uiState.value.originalArea ?: return
        val actionDetails = uiState.value.actionDetails ?: return
        val reactionDetails = uiState.value.reactionDetails ?: return
        val state = _uiState.value

        viewModelScope.launch {
            _uiState.update { it.copy(isSaving = true, error = null, saveSuccess = false) }
            var errorOccurred: String? = null

            val areaChanged = state.areaName != originalArea.name ||
                    state.areaDescription != originalArea.description ||
                    state.isEnabled != originalArea.isEnabled
            if (areaChanged) {
                when (val result = api.updateArea(
                    areaId, UpdateAreaRequest(
                        name = state.areaName.takeIf { it != originalArea.name },
                        description = state.areaDescription.takeIf { it != originalArea.description },
                        isEnabled = state.isEnabled.takeIf { it != originalArea.isEnabled }
                    ))) {
                    is ApiResult.Error -> errorOccurred = "AREA: ${result.message}"
                    is ApiResult.Success -> { /* OK */
                    }
                }
            } else {
                Log.d("EditAreaVM", "AREA details unchanged.")
            }


            if (errorOccurred == null) {
                val preparedActionPayload = preparePayload(state.actionPayload, state.actionSchema)
                if (preparedActionPayload != actionDetails.payload) {
                    when (val result = api.updateAreaAction(
                        areaId,
                        actionDetails.id,
                        UpdateActionRequest(preparedActionPayload)
                    )) {
                        is ApiResult.Error -> errorOccurred = "Action: ${result.message}"
                        is ApiResult.Success -> { /* OK */
                        }
                    }
                } else {
                    Log.d("EditAreaVM", "Action payload unchanged.")
                }
            }

            if (errorOccurred == null) {
                val preparedReactionPayload =
                    preparePayload(state.reactionPayload, state.reactionSchema)
                if (preparedReactionPayload != reactionDetails.payload) {
                    when (val result = api.updateAreaReaction(
                        areaId,
                        reactionDetails.id,
                        UpdateReactionRequest(preparedReactionPayload)
                    )) {
                        is ApiResult.Error -> errorOccurred = "Reaction: ${result.message}"
                        is ApiResult.Success -> { /* OK */
                        }
                    }
                } else {
                    Log.d("EditAreaVM", "Reaction payload unchanged.")
                }
            }

            _uiState.update {
                it.copy(
                    isSaving = false,
                    error = errorOccurred,
                    saveSuccess = errorOccurred == null
                )
            }
        }
    }

    fun resetSaveStatus() {
        _uiState.update { it.copy(saveSuccess = false, error = null) }
    }
}
