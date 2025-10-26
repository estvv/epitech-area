package com.tek.area.ui.home.tabs

import android.annotation.SuppressLint
import android.text.format.DateUtils
import androidx.compose.foundation.border
import androidx.compose.foundation.clickable
import androidx.compose.foundation.gestures.detectTapGestures
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.wrapContentHeight
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.lazy.items
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Close
import androidx.compose.material.icons.filled.Delete
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Description
import androidx.compose.material.icons.outlined.Edit
import androidx.compose.material.icons.outlined.Search
import androidx.compose.material.icons.outlined.Timer
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.IconButtonDefaults
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.style.TextOverflow
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.data.model.ActionDetails
import com.tek.area.data.model.Area
import com.tek.area.data.model.ReactionDetails
import com.tek.area.ui.common.ElevatedCard
import com.tek.area.ui.theme.AREATheme
import java.time.Instant
import java.time.format.DateTimeParseException
import java.util.Locale

@Composable
fun AreaStatusPill(isEnabled: Boolean) {
    val text =
        if (isEnabled) stringResource(R.string.area_active_status) else stringResource(R.string.area_inactive_status)
    val color =
        if (isEnabled) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.secondary
    val textColor =
        if (isEnabled) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onSecondary

    Surface(
        color = color,
        shape = MaterialTheme.shapes.extraLarge,
        modifier = Modifier.padding(horizontal = 4.dp)
    ) {
        Text(
            text = text,
            color = textColor,
            style = MaterialTheme.typography.labelSmall,
            modifier = Modifier.padding(horizontal = 8.dp, vertical = 2.dp)
        )
    }
}

@Composable
fun AreaActionOrReactionInformation(icon: ImageVector, title: String, description: String) {
    Row(
        verticalAlignment = Alignment.CenterVertically,
        horizontalArrangement = Arrangement.spacedBy(8.dp)
    ) {
        Surface(
            color = MaterialTheme.colorScheme.secondary,
            shape = RoundedCornerShape(8.dp),
            modifier = Modifier.size(36.dp)
        ) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = MaterialTheme.colorScheme.primary,
                modifier = Modifier.padding(4.dp)
            )
        }
        Column {
            Text(
                text = title,
                style = MaterialTheme.typography.titleSmall,
                fontWeight = FontWeight.Bold
            )
            Text(
                text = description,
                style = MaterialTheme.typography.bodySmall,
                color = Color.Gray
            )
        }
    }
}

/**
 * Parses an ISO 8601 timestamp and returns a relative time string.
 */
@Composable
private fun FormattedRelativeTime(
    timestamp: String?,
    icon: ImageVector? = null,
    defaultText: String = "Never"
) {
    val relativeTime = remember(timestamp) {
        if (timestamp.isNullOrBlank()) {
            return@remember defaultText
        }
        try {
            val instant = Instant.parse(timestamp)
            val now = System.currentTimeMillis()
            val time = instant.toEpochMilli()

            DateUtils.getRelativeTimeSpanString(
                time,
                now,
                DateUtils.MINUTE_IN_MILLIS
            ).toString()
        } catch (_: DateTimeParseException) {
            "Invalid date" // Fallback for parsing errors
        }
    }

    Row(verticalAlignment = Alignment.CenterVertically) {
        if (icon != null) {
            Icon(
                imageVector = icon,
                contentDescription = null,
                tint = Color.Gray,
                modifier = Modifier
                    .padding(end = 4.dp)
                    .size(16.dp)
            )
        }
        Text(
            text = relativeTime,
            style = MaterialTheme.typography.bodySmall,
            color = Color.Gray
        )
    }
}

@SuppressLint("ConfigurationScreenWidthHeight")
@Composable
fun AreaAreaItemCard(area: Area, onToggle: (Boolean) -> Unit, onDelete: () -> Unit) {
    val action = area.actions.firstOrNull()
    val reaction = area.reactions.firstOrNull()

    fun getCodeParts(code: String?): Pair<String, String> {
        if (code.isNullOrBlank()) {
            return Pair("N/A", "N/A")
        }
        val parts = code.split('.')
        val service = parts.getOrNull(0)?.replaceFirstChar {
            if (it.isLowerCase()) it.titlecase(
                Locale.getDefault()
            ) else it.toString()
        } ?: "N/A"
        val desc = parts.getOrNull(1)?.replaceFirstChar {
            if (it.isLowerCase()) it.titlecase(
                Locale.getDefault()
            ) else it.toString()
        } ?: "N/A"
        return Pair(service, desc)
    }

    val (actionService, actionDesc) = getCodeParts(action?.actionCode)
    val (reactionService, reactionDesc) = getCodeParts(reaction?.reactionCode)

    val actionServiceCode = action?.actionCode?.split('.')?.getOrNull(0)?.lowercase() ?: ""
    val reactionServiceCode = reaction?.reactionCode?.split('.')?.getOrNull(0)?.lowercase() ?: ""

    val actionIcon = remember(actionServiceCode) { getIconForService(actionServiceCode) }
    val reactionIcon = remember(reactionServiceCode) { getIconForService(reactionServiceCode) }

    ElevatedCard(
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        ),
        modifier = Modifier.border(
            width = 0.5.dp,
            color = Color.Black.copy(alpha = 0.1f),
            shape = RoundedCornerShape(8.dp)
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.spacedBy(8.dp),
                modifier = Modifier
                    .fillMaxWidth()
            ) {
                Text(
                    text = area.name,
                    fontWeight = FontWeight.Bold,
                    style = MaterialTheme.typography.titleMedium,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis,
                    modifier = Modifier
                        .wrapContentHeight()
                )
                AreaStatusPill(isEnabled = area.isEnabled)
                Spacer(modifier = Modifier.weight(1f))
                IconButton(
                    onClick = onDelete,
                    colors = IconButtonDefaults.iconButtonColors(
                        contentColor = MaterialTheme.colorScheme.error
                    )
                ) {
                    Icon(
                        imageVector = Icons.Default.Delete,
                        contentDescription = "Delete AREA"
                    )
                }
                Switch(
                    checked = area.isEnabled,
                    onCheckedChange = onToggle
                )
            }
            HorizontalDivider(
                thickness = 1.dp,
                color = Color.Gray.copy(alpha = 0.3f)
            )
            Row(
                modifier = Modifier.fillMaxWidth(),
                verticalAlignment = Alignment.CenterVertically
            ) {
                Icon(
                    imageVector = Icons.Outlined.Description,
                    contentDescription = "Description",
                    tint = Color.Gray,
                    modifier = Modifier
                        .padding(end = 4.dp)
                        .size(16.dp)
                )
                Text(
                    text = area.description.ifEmpty { stringResource(R.string.home_area_no_desc) },
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.Gray,
                    maxLines = 2,
                    overflow = TextOverflow.Ellipsis
                )
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                AreaActionOrReactionInformation(
                    actionIcon,
                    actionService,
                    actionDesc
                )
                Icon(
                    imageVector = Icons.Outlined.Bolt,
                    contentDescription = null,
                    tint = MaterialTheme.colorScheme.primary
                )
                AreaActionOrReactionInformation(
                    reactionIcon,
                    reactionService,
                    reactionDesc
                )
            }
            Row(
                verticalAlignment = Alignment.CenterVertically,
                horizontalArrangement = Arrangement.SpaceBetween,
                modifier = Modifier.fillMaxWidth()
            ) {
                FormattedRelativeTime(
                    timestamp = area.lastExecuted,
                    icon = Icons.Outlined.Timer,
                    defaultText = "Never run"
                )
                Text(
                    text = "x triggers",
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.Gray
                )
                FormattedRelativeTime(
                    timestamp = area.updatedAt,
                    icon = Icons.Outlined.Edit,
                    defaultText = "Just now"
                )
            }
        }
    }
}

enum class AreaFilter {
    All,
    Active,
    Inactive
}

@Composable
fun AREAsScreenContent(
    areasList: List<Area>,
    onToggleArea: (Area, Boolean) -> Unit,
    onDeleteArea: (Area) -> Unit
) {
    var searchQuery by remember { mutableStateOf("") }
    var selectedFilter by remember { mutableStateOf(AreaFilter.All) }

    val filteredAreas = remember(searchQuery, selectedFilter, areasList) {
        areasList.filter { area ->
            val matchesSearch = area.name.contains(searchQuery, ignoreCase = true)
            val matchesFilter = when (selectedFilter) {
                AreaFilter.All -> true
                AreaFilter.Active -> area.isEnabled
                AreaFilter.Inactive -> !area.isEnabled
            }
            matchesSearch && matchesFilter
        }
    }

    val allCount = areasList.size
    val activeCount = areasList.count { it.isEnabled }
    val inactiveCount = areasList.count { !it.isEnabled }

    val focusManager = LocalFocusManager.current

    Column(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp)
            .pointerInput(Unit) {
                detectTapGestures(onTap = {
                    focusManager.clearFocus()
                })
            },
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        OutlinedTextField(
            value = searchQuery,
            onValueChange = { searchQuery = it },
            label = { Text(stringResource(R.string.area_search_placeholder)) },
            modifier = Modifier.fillMaxWidth(),
            leadingIcon = {
                Icon(
                    imageVector = Icons.Outlined.Search,
                    contentDescription = null
                )
            },
            trailingIcon = {
                if (searchQuery.isNotEmpty()) {
                    Icon(
                        imageVector = Icons.Default.Close,
                        contentDescription = stringResource(R.string.area_clear_search_desc),
                        modifier = Modifier.clickable {
                            searchQuery = ""
                        }
                    )
                }
            },
            keyboardOptions = KeyboardOptions(
                imeAction = ImeAction.Search
            ),
            keyboardActions = KeyboardActions(
                onSearch = {
                    focusManager.clearFocus()
                }
            )
        )

        Row(
            modifier = Modifier.fillMaxWidth(),
            horizontalArrangement = Arrangement.SpaceBetween
        ) {
            Button(
                onClick = { selectedFilter = AreaFilter.All },
                colors = if (selectedFilter == AreaFilter.All) ButtonDefaults.buttonColors() else ButtonDefaults.outlinedButtonColors()
            ) {
                Text(stringResource(R.string.area_filter_all, allCount))
            }
            Button(
                onClick = { selectedFilter = AreaFilter.Active },
                colors = if (selectedFilter == AreaFilter.Active) ButtonDefaults.buttonColors() else ButtonDefaults.outlinedButtonColors()
            ) {
                Text(stringResource(R.string.area_filter_active, activeCount))
            }
            Button(
                onClick = { selectedFilter = AreaFilter.Inactive },
                colors = if (selectedFilter == AreaFilter.Inactive) ButtonDefaults.buttonColors() else ButtonDefaults.outlinedButtonColors()
            ) {
                Text(stringResource(R.string.area_filter_inactive, inactiveCount))
            }
        }

        if (filteredAreas.isEmpty()) {
            Box(
                modifier = Modifier
                    .fillMaxSize()
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Text(stringResource(R.string.area_no_areas_found))
            }
        } else {
            LazyColumn(
                modifier = Modifier.fillMaxSize(),
                verticalArrangement = Arrangement.spacedBy(16.dp)
            ) {
                items(filteredAreas) { area ->
                    AreaAreaItemCard(
                        area = area,
                        onToggle = { isEnabled -> onToggleArea(area, isEnabled) },
                        onDelete = {
                            onDeleteArea(area)
                        }
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun AreaItemCardPreview() {
    AREATheme {
        AreaAreaItemCard(
            Area(
                1,
                1,
                "AREA 1",
                "This is the first AREA",
                true,
                "N/A",
                "N/A",
                "N/A",
                actions = listOf(
                    ActionDetails(
                        1,
                        1,
                        "gmail.newMail",
                        emptyMap(),
                        "N/A",
                        "N/A"
                    )
                ),
                reactions = listOf(
                    ReactionDetails(
                        1,
                        1,
                        "discord.sendMessage",
                        emptyMap(),
                        "N/A",
                        "N/A"
                    )
                )
            ),
            onToggle = {},
            onDelete = {}
        )
    }
}

@Preview(showBackground = true, widthDp = 380)
@Composable
fun AREAsScreenContentPreview() {
    AREATheme {
        AREAsScreenContent(
            areasList = listOf(
                Area(
                    1,
                    1,
                    "AREA 1",
                    "This is the first AREA",
                    true,
                    "N/A",
                    "N/A",
                    "N/A",
                    actions = listOf(
                        ActionDetails(
                            1,
                            1,
                            "service1.action1",
                            emptyMap(),
                            "N/A",
                            "N/A"
                        )
                    ),
                    reactions = listOf(
                        ReactionDetails(
                            1,
                            1,
                            "service2.reaction1",
                            emptyMap(),
                            "N/A",
                            "N/A"
                        )
                    )
                ),
                Area(
                    2,
                    1,
                    "AREA 2",
                    "",
                    false,
                    "N/A",
                    "N/A",
                    "N/A",
                    actions = listOf(
                        ActionDetails(
                            1,
                            1,
                            "service3.action2",
                            emptyMap(),
                            "N/A",
                            "N/A"
                        )
                    ),
                    reactions = listOf(
                        ReactionDetails(
                            1,
                            1,
                            "service4.reaction2",
                            emptyMap(),
                            "N/A",
                            "N/A"
                        )
                    )
                )
            ),
            onToggleArea = { _, _ -> },
            onDeleteArea = { _ -> }
        )
    }
}
