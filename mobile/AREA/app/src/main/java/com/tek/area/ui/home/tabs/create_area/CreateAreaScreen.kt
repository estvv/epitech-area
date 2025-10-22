package com.tek.area.ui.home.tabs.create_area

import androidx.compose.animation.Crossfade
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Scaffold
import androidx.compose.runtime.Composable
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.ui.Modifier
import androidx.compose.ui.tooling.preview.Preview
import androidx.lifecycle.viewmodel.compose.viewModel
import com.tek.area.ui.home.tabs.create_area.steps.StepSelectAction
import com.tek.area.ui.home.tabs.create_area.steps.StepSelectReaction
import com.tek.area.ui.home.tabs.create_area.steps.StepSummary
import com.tek.area.ui.theme.AREATheme

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun CreateAreaScreen(
    onNavigateBack: () -> Unit
) {
    val viewModel: CreateAreaViewModel = viewModel()
    val uiState by viewModel.uiState.collectAsState()

    Scaffold(
        bottomBar = {
            CreateAreaBottomBar(
                currentStep = uiState.currentStep,
                isNextEnabled = isNextStepEnabled(uiState),
                onNextClick = { viewModel.goToNextStep() },
                onBackClick = {
                    if (uiState.currentStep == 0) {
                        onNavigateBack()
                    } else {
                        viewModel.goToPreviousStep()
                    }
                },
                onCreateClick = {
                    viewModel.createArea()
                    // TODO: Handle navigation after creation or show success message
                }
            )
        }
    ) { paddingValues ->
        Crossfade(
            targetState = uiState.currentStep,
            modifier = Modifier.padding(paddingValues),
            label = "CreateAreaStep"
        ) { step ->
            when (step) {
                0 -> StepSelectAction(
                    state = uiState,
                    onServiceSelected = { viewModel.onActionServiceSelected(it) },
                    onActionSelected = { viewModel.onActionSelected(it) },
                    onPayloadChanged = { key, value ->
                        viewModel.onActionPayloadChanged(
                            key,
                            value
                        )
                    }
                )

                1 -> StepSelectReaction(
                    state = uiState,
                    onServiceSelected = { viewModel.onReactionServiceSelected(it) },
                    onReactionSelected = { viewModel.onReactionSelected(it) },
                    onPayloadChanged = { key, value -> viewModel.onReactionPayloadChanged(key, value) }
                )

                2 -> StepSummary(
                    state = uiState,
                    onNameChanged = { viewModel.onAreaNameChange(it) },
                    onDescriptionChanged = { viewModel.onAreaDescriptionChange(it) }
                )
            }
        }
    }
}

private fun isNextStepEnabled(state: CreateAreaUiState): Boolean {
    return when (state.currentStep) {
        0 -> state.selectedAction != null
        1 -> state.selectedReaction != null
        2 -> state.areaName.isNotBlank()
        else -> false
    }
}

@Preview(showBackground = true)
@Composable
private fun CreateAreaScreenPreview() {
    AREATheme {
        CreateAreaScreen(onNavigateBack = {})
    }
}
