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
import com.tek.area.data.model.Reaction
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState
import com.tek.area.ui.home.tabs.create_area.ReactionCard
import com.tek.area.ui.home.tabs.create_area.ServiceReactionCard

@Composable
fun StepSelectReaction(
    state: CreateAreaUiState,
    onServiceSelected: (String) -> Unit,
    onReactionSelected: (Reaction) -> Unit,
    onPayloadChanged: (String, String) -> Unit
) {
    LazyColumn(modifier = Modifier.padding(horizontal = 16.dp)) {
        item {
            Text("Step 2: Choose a Reaction", style = MaterialTheme.typography.headlineSmall)
            Text("Select a service to see its available reactions.")
        }

        // --- Service Selection ---
        item {
            Text(
                "Services",
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 16.dp)
            )
        }
        items(state.reactionServices) { service ->
            ServiceReactionCard(
                service = service,
                isSelected = state.selectedReactionService == service.service,
                onClick = { onServiceSelected(service.service) }
            )
        }

        // --- Reaction Selection (Visible only if a service is selected) ---
        if (state.selectedReactionService != null) {
            item {
                Text(
                    "Reactions for ${state.selectedReactionService}",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 16.dp)
                )
            }
            if (state.availableReactions.isNotEmpty()) {
                items(state.availableReactions) { reaction ->
                    ReactionCard(
                        reaction = reaction,
                        isSelected = state.selectedReaction?.code == reaction.code,
                        onClick = { onReactionSelected(reaction) }
                    )
                }
            } else {
                item { Text("No reactions available for this service.") }
            }
        }

        // --- Payload Input (Visible only if a reaction is selected) ---
        if (state.selectedReaction != null) {
            item {
                Column(modifier = Modifier.padding(top = 16.dp)) {
                    Text(
                        "Configure Reaction: ${state.selectedReaction.code}",
                        style = MaterialTheme.typography.titleMedium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    for ((key, property) in state.selectedReaction.payloadSchema.properties) {
                        OutlinedTextField(
                            value = state.reactionPayload[key] ?: "",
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
