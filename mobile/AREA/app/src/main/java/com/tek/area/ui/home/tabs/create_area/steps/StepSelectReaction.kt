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
fun StepSelectReaction(
    state: CreateAreaUiState,
    onServiceSelected: (Service) -> Unit,
    onReactionSelected: (ActionReaction) -> Unit
) {
    LazyColumn(modifier = Modifier.padding(16.dp)) {
        item {
            Text(
                "Step 2: Choose a Reaction",
                style = MaterialTheme.typography.headlineSmall
            )
            Text("Select a service to see its available reactions.")
        }

        item {
            Text(
                "Services",
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 16.dp)
            )
        }
        items(state.reactionServices) { service ->
            ServiceCard(
                service = service,
                isSelected = state.selectedReactionService?.code == service.code,
                onClick = { onServiceSelected(service) }
            )
        }

        if (state.selectedReactionService != null) {
            item {
                Text(
                    "Reactions for ${state.selectedReactionService.name}",
                    style = MaterialTheme.typography.titleMedium,
                    modifier = Modifier.padding(top = 16.dp)
                )
            }
            if (state.availableReactions.isNotEmpty()) {
                items(state.availableReactions) { reaction ->
                    ActionReactionCard(
                        actionReaction = reaction,
                        isSelected = state.selectedReaction?.id == reaction.id,
                        onClick = { onReactionSelected(reaction) }
                    )
                }
            } else {
                item { Text("No reactions available for this service.") }
            }
        }
    }
}