package com.tek.area.ui.home.tabs.create_area.steps

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.ui.home.tabs.AreaActionOrReactionInformation
import com.tek.area.ui.home.tabs.create_area.CreateAreaUiState

@Composable
fun StepSummary(
    state: CreateAreaUiState,
    onNameChanged: (String) -> Unit,
    onDescriptionChanged: (String) -> Unit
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

        Row(
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.SpaceBetween,
            modifier = Modifier.fillMaxWidth()
        ) {
            state.selectedActionService?.let {
                state.selectedAction?.let { it1 ->
                    AreaActionOrReactionInformation(
                        Icons.Outlined.Bolt,
                        it1.code,
                        it1.description
                    )
                }
            }
            Icon(
                imageVector = Icons.Outlined.Bolt,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary
            )
            state.selectedReactionService?.let {
                state.selectedReaction?.let { it1 ->
                    AreaActionOrReactionInformation(
                        Icons.Outlined.Bolt,
                        it1.code,
                        it1.description
                    )
                }
            }
        }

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
    }
}
