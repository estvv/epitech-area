package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.data.model.Reaction
import com.tek.area.data.model.UserServiceStatus
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState
import com.tek.area.ui.home.tabs.create_area.ReactionCard
import com.tek.area.ui.home.tabs.create_area.ServiceReactionCard

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StepSelectReaction(
    state: CreateAreaUiState,
    connectedServices: List<UserServiceStatus>,
    onServiceSelected: (String) -> Unit,
    onReactionSelected: (Reaction) -> Unit,
    onPayloadChanged: (String, String) -> Unit
) {
    LazyColumn(modifier = Modifier.padding(horizontal = 16.dp)) {
        item {
            Text(
                stringResource(R.string.create_area_step2_title),
                style = MaterialTheme.typography.headlineSmall
            )
            Text(stringResource(R.string.create_area_step2_description))
        }

        item {
            Text(
                stringResource(R.string.create_area_services_label),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 16.dp)
            )
        }
        items(state.reactionServices) { service ->
            val serviceStatus = connectedServices.find { it.code == service.service }
            val isEnabled = serviceStatus?.authType == "none" || serviceStatus?.connected == true

            ServiceReactionCard(
                serviceName = serviceStatus?.name ?: "Unknown service",
                isSelected = state.selectedReactionService == service.service,
                isEnabled = isEnabled,
                onClick = { onServiceSelected(service.service) }
            )
        }

        if (state.selectedReactionService != null) {
            item {
                Text(
                    stringResource(
                        R.string.create_area_reactions_for_service_title,
                        state.selectedReactionService
                    ),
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
                item { Text(stringResource(R.string.create_area_no_reactions_available)) }
            }
        }

        if (state.selectedReaction != null) {
            item {
                Column(modifier = Modifier.padding(top = 16.dp)) {
                    Text(
                        stringResource(
                            R.string.create_area_configure_reaction_title,
                            state.selectedReaction.code
                        ),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    state.selectedAction?.resultSchema?.properties?.takeIf { it.isNotEmpty() }
                        ?.let { properties ->
                            HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                            Text(
                                stringResource(R.string.create_area_reaction_variables_title),
                                style = MaterialTheme.typography.titleSmall
                            )
                            properties.keys.forEach { key ->
                                Text(
                                    text = "- {$key}",
                                    style = MaterialTheme.typography.bodyMedium,
                                    modifier = Modifier.padding(start = 8.dp)
                                )
                            }
                            Text(
                                stringResource(R.string.create_area_reaction_variables_explanation),
                                style = MaterialTheme.typography.bodySmall,
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                modifier = Modifier.padding(top = 4.dp, bottom = 8.dp)
                            )
                            HorizontalDivider(modifier = Modifier.padding(vertical = 8.dp))
                        }
                    PayloadFields(
                        schema = state.selectedReaction.payloadSchema,
                        payload = state.reactionPayload,
                        onPayloadChanged = onPayloadChanged
                    )
                }
            }
        }
        item { Spacer(Modifier.height(16.dp)) }
    }
}