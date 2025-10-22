package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.unit.dp
import com.tek.area.data.model.Action
import com.tek.area.ui.home.tabs.create_area.ActionCard
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState
import com.tek.area.ui.home.tabs.create_area.ServiceActionCard

@Composable
fun StepSelectAction(
    state: CreateAreaUiState,
    onServiceSelected: (String) -> Unit,
    onActionSelected: (Action) -> Unit,
    onPayloadChanged: (String, String) -> Unit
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
            ServiceActionCard(
                service = service,
                isSelected = state.selectedActionService == service.service,
                onClick = { onServiceSelected(service.service) }
            )
        }

        // --- Action Selection (Visible only if a service is selected) ---
        if (state.selectedActionService != null) {
            item {
                Text(
                    "Actions for ${state.selectedActionService}",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 16.dp)
                )
            }
            if (state.availableActions.isNotEmpty()) {
                items(state.availableActions) { action ->
                    ActionCard(
                        action = action,
                        isSelected = state.selectedAction?.code == action.code,
                        onClick = { onActionSelected(action) }
                    )
                }
            } else {
                item { Text("No actions available for this service.") }
            }
        }

        // --- Payload Input (Visible only if an action is selected) ---
        if (state.selectedAction != null) {
            item {
                Column(modifier = Modifier.padding(top = 16.dp)) {
                    Text(
                        "Configure Action: ${state.selectedAction.code}",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    for ((key, property) in state.selectedAction.payloadSchema.properties) {
                        OutlinedTextField(
                            value = state.actionPayload[key] ?: "",
                            onValueChange = { onPayloadChanged(key, it) },
                            label = { Text("${key.replaceFirstChar { it.uppercase() }} (${property.type})") },
                            modifier = Modifier.fillMaxWidth()
                        )
                        Spacer(modifier = Modifier.height(8.dp))
                    }
                }
            }
        }
    }
}
