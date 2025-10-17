package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tek.area.data.model.ActionReaction
import com.tek.area.data.model.Service
import com.tek.area.ui.home.tabs.create_area.ActionReactionCard
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState
import com.tek.area.ui.home.tabs.create_area.ServiceCard

@Composable
fun StepSelectAction(
    state: CreateAreaUiState,
    onServiceSelected: (Service) -> Unit,
    onActionSelected: (ActionReaction) -> Unit
) {
    LazyColumn(modifier = Modifier.padding(horizontal = 16.dp)) {
        item {
            Text("Step 1: Choose an Action", style = MaterialTheme.typography.headlineSmall)
            Text("Select a service to see its available actions.")
        }

        // --- Service Selection ---
        item {
            Text(
                "Services",
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 16.dp)
            )
        }
        items(state.actionServices) { service ->
            ServiceCard(
                service = service,
                isSelected = state.selectedActionService?.code == service.code,
                onClick = { onServiceSelected(service) }
            )
        }

        // --- Action Selection (Visible only if a service is selected) ---
        if (state.selectedActionService != null) {
            item {
                Text(
                    "Actions for ${state.selectedActionService.name}",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 16.dp)
                )
            }
            if (state.availableActions.isNotEmpty()) {
                items(state.availableActions) { action ->
                    ActionReactionCard(
                        actionReaction = action,
                        isSelected = state.selectedAction?.id == action.id,
                        onClick = { onActionSelected(action) }
                    )
                }
            } else {
                item { Text("No actions available for this service.") }
            }
        }
    }
}
