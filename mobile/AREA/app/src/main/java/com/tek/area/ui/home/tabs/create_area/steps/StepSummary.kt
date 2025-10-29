package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState

@Composable
fun StepSummary(
    state: CreateAreaUiState,
    onNameChanged: (String) -> Unit,
    onDescriptionChanged: (String) -> Unit,
    onEnabledChanged: (Boolean) -> Unit
) {
    Column(
        modifier = Modifier
            .padding(16.dp)
            .fillMaxWidth(),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        Text(
            stringResource(R.string.create_area_step3_title),
            style = MaterialTheme.typography.headlineSmall
        )

        Text(
            stringResource(
                R.string.create_area_summary_description,
                state.selectedAction?.code.orEmpty(),
                state.selectedActionService.orEmpty(),
                state.selectedReaction?.code.orEmpty(),
                state.selectedReactionService.orEmpty()
            ),
            style = MaterialTheme.typography.bodyLarge
        )

        Spacer(modifier = Modifier.height(8.dp))

        OutlinedTextField(
            value = state.areaName,
            onValueChange = onNameChanged,
            label = { Text(stringResource(R.string.create_area_name_label)) },
            modifier = Modifier.fillMaxWidth(),
            isError = state.areaName.isBlank()
        )

        OutlinedTextField(
            value = state.areaDescription,
            onValueChange = onDescriptionChanged,
            label = { Text(stringResource(R.string.create_area_description_label)) },
            modifier = Modifier.fillMaxWidth()
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Text(
                text = stringResource(R.string.create_area_enable_label),
                style = MaterialTheme.typography.bodyLarge
            )
            Switch(
                checked = state.isEnabledOnCreate,
                onCheckedChange = onEnabledChanged
            )
        }

        if (state.creationError != null) {
            Spacer(modifier = Modifier.height(8.dp))
            Text(
                text = state.creationError,
                color = MaterialTheme.colorScheme.error,
                style = MaterialTheme.typography.bodyMedium,
                modifier = Modifier.fillMaxWidth()
            )
        }
    }
}
