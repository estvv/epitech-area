package com.tek.area.ui.home.tabs.create_area

import androidx.lifecycle.ViewModel
import com.tek.area.data.model.ActionReaction
import com.tek.area.data.model.Service
import kotlinx.coroutines.flow.MutableStateFlow
import kotlinx.coroutines.flow.StateFlow
import kotlinx.coroutines.flow.asStateFlow
import kotlinx.coroutines.flow.update

data class CreateAreaUiState(
    val currentStep: Int = 0, // 0: Action, 1: Reaction, 2: Summary

    // Action selection state
    val actionServices: List<Service> = emptyList(),
    val availableActions: List<ActionReaction> = emptyList(),
    val selectedActionService: Service? = null,
    val selectedAction: ActionReaction? = null,

    // Reaction selection state
    val reactionServices: List<Service> = emptyList(),
    val availableReactions: List<ActionReaction> = emptyList(),
    val selectedReactionService: Service? = null,
    val selectedReaction: ActionReaction? = null,

    // Summary state
    val areaName: String = "",
    val areaDescription: String = ""
)

class CreateAreaViewModel : ViewModel() {

    private val _uiState = MutableStateFlow(CreateAreaUiState())
    val uiState: StateFlow<CreateAreaUiState> = _uiState.asStateFlow()

    // --- Fake Data ---
    private val fakeServices = listOf(
        Service(code = "gmail", name = "Gmail"),
        Service(code = "discord", name = "Discord"),
        Service(code = "github", name = "GitHub")
    )

    private val fakeActions = listOf(
        ActionReaction(
            id = 1,
            code = "gmail.newMail",
            name = "New mail received",
            description = "Triggers when a new email arrives.",
            serviceId = "gmail",
            service = Service("gmail", "Gmail")
        ),
        ActionReaction(
            id = 2,
            code = "gmail.newMailFrom",
            name = "New mail from specific sender",
            description = "Triggers when an email from a specific person arrives.",
            serviceId = "gmail",
            service = Service("gmail", "Gmail")
        ),
        ActionReaction(
            id = 3,
            code = "discord.newMessage",
            name = "New message in channel",
            description = "Triggers on a new message in a specific channel.",
            serviceId = "discord",
            service = Service("discord", "Discord")
        ),
        ActionReaction(
            id = 4,
            code = "github.newCommit",
            name = "New commit pushed",
            description = "Triggers on a new commit to a branch.",
            serviceId = "github",
            service = Service("github", "GitHub")
        )
    )

    private val fakeReactions = listOf(
        ActionReaction(
            id = 1,
            code = "gmail.sendMail",
            name = "Send an email",
            description = "Sends a new email.",
            serviceId = "gmail",
            service = Service("gmail", "Gmail")
        ),
        ActionReaction(
            id = 2,
            code = "discord.sendMessage",
            name = "Post a message",
            description = "Posts a message to a channel.",
            serviceId = "discord",
            service = Service("discord", "Discord")
        ),
        ActionReaction(
            id = 3,
            code = "discord.addRole",
            name = "Add a role to a user",
            description = "Grants a role to a user.",
            serviceId = "discord",
            service = Service("discord", "Discord")
        ),
        ActionReaction(
            id = 4,
            code = "github.createIssue",
            name = "Create an issue",
            description = "Opens a new issue in a repository.",
            serviceId = "github",
            service = Service("github", "GitHub")
        )
    )

    init {
        // Initialize with fake services for both action and reaction steps
        _uiState.value = CreateAreaUiState(
            actionServices = fakeServices,
            reactionServices = fakeServices
        )
    }

    // --- Action Step Methods ---
    fun onActionServiceSelected(service: Service) {
        _uiState.update { currentState ->
            currentState.copy(
                selectedActionService = service,
                availableActions = fakeActions.filter { it.serviceId == service.code },
                selectedAction = null // Reset action selection
            )
        }
    }

    fun onActionSelected(action: ActionReaction) {
        _uiState.update { it.copy(selectedAction = action) }
    }

    // --- Reaction Step Methods ---
    fun onReactionServiceSelected(service: Service) {
        _uiState.update { currentState ->
            currentState.copy(
                selectedReactionService = service,
                availableReactions = fakeReactions.filter { it.serviceId == service.code },
                selectedReaction = null // Reset reaction selection
            )
        }
    }

    fun onReactionSelected(reaction: ActionReaction) {
        _uiState.update { it.copy(selectedReaction = reaction) }
    }

    // --- Summary Step Methods ---
    fun onAreaNameChange(name: String) {
        _uiState.update { it.copy(areaName = name) }
    }

    fun onAreaDescriptionChange(description: String) {
        _uiState.update { it.copy(areaDescription = description) }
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
        // Here you could navigate away or show a success message.
    }
}