package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.text.input.KeyboardType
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
                        val isRequired = state.selectedReaction.payloadSchema.required.contains(key)
                        val labelText =
                            "${key.replaceFirstChar { it.uppercase() }}${if (isRequired) "*" else ""}"

                        when (property.type) {
                            "boolean" -> {
                                val isChecked =
                                    state.reactionPayload[key]?.toBooleanStrictOrNull() ?: false
                                Row(
                                    modifier = Modifier.fillMaxWidth(),
                                    verticalAlignment = Alignment.CenterVertically,
                                    horizontalArrangement = Arrangement.SpaceBetween
                                ) {
                                    Text(labelText)
                                    Switch(
                                        checked = isChecked,
                                        onCheckedChange = { onPayloadChanged(key, it.toString()) }
                                    )
                                }
                            }

                            "number" -> {
                                val value = state.actionPayload[key] ?: ""
                                OutlinedTextField(
                                    value = value,
                                    onValueChange = { newValue ->
                                        if (newValue.all { it.isDigit() }) {
                                            onPayloadChanged(key, newValue)
                                        }
                                    },
                                    label = { Text(labelText) },
                                    modifier = Modifier.fillMaxWidth(),
                                    isError = isRequired && value.isBlank(),
                                    keyboardOptions = KeyboardOptions(keyboardType = KeyboardType.Number)
                                )
                                if (isRequired && value.isBlank()) {
                                    Text(
                                        text = "This field is required.",
                                        color = MaterialTheme.colorScheme.error,
                                        style = MaterialTheme.typography.bodySmall,
                                        modifier = Modifier.padding(start = 16.dp)
                                    )
                                }
                            }

                            else -> { // Handles "string" etc.
                                val value = state.reactionPayload[key] ?: ""
                                OutlinedTextField(
                                    value = value,
                                    onValueChange = { onPayloadChanged(key, it) },
                                    label = { Text(labelText) },
                                    modifier = Modifier.fillMaxWidth(),
                                    isError = isRequired && value.isBlank()
                                )
                                if (isRequired && value.isBlank()) {
                                    Text(
                                        text = "This field is required.",
                                        color = MaterialTheme.colorScheme.error,
                                        style = MaterialTheme.typography.bodySmall,
                                        modifier = Modifier.padding(start = 16.dp)
                                    )
                                }
                            }
                        }
                        Spacer(modifier = Modifier.height(8.dp))
                    }
                }
            }
        }
    }
}
