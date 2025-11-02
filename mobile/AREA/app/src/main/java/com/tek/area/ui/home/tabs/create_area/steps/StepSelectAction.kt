package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.data.model.Action
import com.tek.area.data.model.UserServiceStatus
import com.tek.area.ui.home.tabs.create_area.ActionCard
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState
import com.tek.area.ui.home.tabs.create_area.ServiceActionCard

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun StepSelectAction(
    state: CreateAreaUiState,
    connectedServices: List<UserServiceStatus>,
    onServiceSelected: (String) -> Unit,
    onActionSelected: (Action) -> Unit,
    onPayloadChanged: (String, String) -> Unit
) {
    LazyColumn(modifier = Modifier.padding(horizontal = 16.dp)) {
        item {
            Text(
                stringResource(R.string.create_area_step1_title),
                style = MaterialTheme.typography.headlineSmall
            )
            Text(stringResource(R.string.create_area_step1_description))
        }

        item {
            Text(
                stringResource(R.string.create_area_services_label),
                style = MaterialTheme.typography.titleMedium,
                modifier = Modifier.padding(top = 16.dp)
            )
        }
        items(state.actionServices) { service ->
            val serviceStatus = connectedServices.find { it.code == service.service }
            val isEnabled = serviceStatus?.authType == "none" || serviceStatus?.connected == true

            ServiceActionCard(
                serviceName = serviceStatus?.name ?: "Unknown service",
                isSelected = state.selectedActionService == service.service,
                isEnabled = isEnabled,
                onClick = { onServiceSelected(service.service) }
            )
        }

        if (state.selectedActionService != null) {
            item {
                Text(
                    stringResource(
                        R.string.create_area_actions_for_service_title,
                        state.selectedActionService
                    ),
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
                item { Text(stringResource(R.string.create_area_no_actions_available)) }
            }
        }

        if (state.selectedAction != null) {
            item {
                Column(modifier = Modifier.padding(top = 16.dp)) {
                    Text(
                        stringResource(
                            R.string.create_area_configure_action_title,
                            state.selectedAction.code
                        ),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Spacer(modifier = Modifier.height(8.dp))
                    PayloadFields(
                        schema = state.selectedAction.payloadSchema,
                        payload = state.actionPayload,
                        onPayloadChanged = onPayloadChanged
                    )
                }
            }
        }
    }
}