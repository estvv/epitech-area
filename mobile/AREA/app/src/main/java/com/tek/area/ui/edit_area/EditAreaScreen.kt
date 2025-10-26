package com.tek.area.ui.edit_area

import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.ArrowBack
import androidx.compose.material3.Button
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.unit.dp
import androidx.lifecycle.viewmodel.compose.viewModel
import com.tek.area.R
import com.tek.area.ui.common.LoadingScreen
import com.tek.area.ui.home.tabs.create_area.steps.PayloadFields
import com.tek.area.ui.utils.getCodeParts

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun EditAreaScreen(
    onNavigateBack: () -> Unit,
    viewModel: EditAreaViewModel = viewModel()
) {
    val uiState by viewModel.uiState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val context = LocalContext.current

    LaunchedEffect(uiState.saveSuccess, uiState.error) {
        if (uiState.saveSuccess) {
            snackbarHostState.showSnackbar(context.getString(R.string.edit_area_save_success))
            viewModel.resetSaveStatus()
            onNavigateBack()
        }
        uiState.error?.let {
            snackbarHostState.showSnackbar(context.getString(R.string.edit_area_save_error, it))
            viewModel.resetSaveStatus()
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            TopAppBar(
                title = { Text(stringResource(R.string.edit_area_title)) },
                navigationIcon = {
                    IconButton(onClick = onNavigateBack) {
                        Icon(Icons.AutoMirrored.Filled.ArrowBack, stringResource(R.string.nav_back))
                    }
                },
                actions = {
                    Button(
                        onClick = { viewModel.saveChanges() },
                        enabled = !uiState.isLoading && !uiState.isSaving &&
                                uiState.areaName.isNotBlank() && viewModel.arePayloadsValid()
                    ) {
                        if (uiState.isSaving) {
                            CircularProgressIndicator(
                                modifier = Modifier.size(24.dp),
                                strokeWidth = 2.dp
                            )
                        } else {
                            Text(stringResource(R.string.edit_area_save_button))
                        }
                    }
                }
            )
        }
    ) { paddingValues ->
        if (uiState.isLoading) {
            LoadingScreen()
        } else if (uiState.originalArea == null) {
            Box(
                Modifier
                    .fillMaxSize()
                    .padding(paddingValues)
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(
                    uiState.error ?: stringResource(R.string.edit_area_load_error),
                    color = MaterialTheme.colorScheme.error
                )
            }
        } else {
            Column(
                modifier = Modifier
                    .padding(paddingValues)
                    .padding(horizontal = 16.dp, vertical = 8.dp)
                    .fillMaxSize()
                    .verticalScroll(rememberScrollState()),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                Text("AREA Details", style = MaterialTheme.typography.titleMedium)
                OutlinedTextField(
                    value = uiState.areaName,
                    onValueChange = viewModel::onAreaNameChange,
                    label = { Text(stringResource(R.string.create_area_name_label)) },
                    modifier = Modifier.fillMaxWidth(),
                    isError = uiState.areaName.isBlank(),
                    singleLine = true
                )
                OutlinedTextField(
                    value = uiState.areaDescription,
                    onValueChange = viewModel::onAreaDescriptionChange,
                    label = { Text(stringResource(R.string.create_area_description_label)) },
                    modifier = Modifier.fillMaxWidth(),
                    minLines = 2
                )
                Row(
                    modifier = Modifier.fillMaxWidth(),
                    verticalAlignment = Alignment.CenterVertically,
                    horizontalArrangement = Arrangement.SpaceBetween
                ) {
                    Text(
                        stringResource(R.string.create_area_enable_label),
                        style = MaterialTheme.typography.bodyLarge
                    )
                    Switch(
                        checked = uiState.isEnabled,
                        onCheckedChange = viewModel::onAreaEnabledChange
                    )
                }

                HorizontalDivider()

                val actionDetails = uiState.actionDetails
                val actionSchema = uiState.actionSchema
                if (actionDetails != null) {
                    val (actionService, actionName) = getCodeParts(actionDetails.actionCode)
                    Text(
                        stringResource(R.string.create_area_step1_title),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text("Service: $actionService", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "Action: $actionName",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(8.dp))
                    Text("Configuration", style = MaterialTheme.typography.titleSmall)

                    if (actionSchema != null) {
                        PayloadFields(
                            schema = actionSchema,
                            payload = uiState.actionPayload,
                            onPayloadChanged = viewModel::onActionPayloadChanged
                        )
                    } else {
                        Text(
                            "Could not load configuration options for this action.",
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                } else {
                    Text(
                        "No Action associated with this AREA.",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }


                HorizontalDivider()

                val reactionDetails = uiState.reactionDetails
                val reactionSchema = uiState.reactionSchema
                if (reactionDetails != null) {
                    val (reactionService, reactionName) = getCodeParts(reactionDetails.reactionCode)
                    Text(
                        stringResource(R.string.create_area_step2_title),
                        style = MaterialTheme.typography.titleMedium
                    )
                    Text("Service: $reactionService", style = MaterialTheme.typography.bodyMedium)
                    Text(
                        "Reaction: $reactionName",
                        style = MaterialTheme.typography.bodyMedium,
                        fontWeight = FontWeight.Bold
                    )
                    Spacer(Modifier.height(8.dp))
                    Text("Configuration", style = MaterialTheme.typography.titleSmall)

                    if (reactionSchema != null) {
                        PayloadFields(
                            schema = reactionSchema,
                            payload = uiState.reactionPayload,
                            onPayloadChanged = viewModel::onReactionPayloadChanged
                        )
                    } else {
                        Text(
                            "Could not load configuration options for this reaction.",
                            color = MaterialTheme.colorScheme.error,
                            style = MaterialTheme.typography.bodySmall
                        )
                    }
                } else {
                    Text(
                        "No Reaction associated with this AREA.",
                        style = MaterialTheme.typography.bodyMedium
                    )
                }
                Spacer(Modifier.height(16.dp))
            }
        }
    }
}
