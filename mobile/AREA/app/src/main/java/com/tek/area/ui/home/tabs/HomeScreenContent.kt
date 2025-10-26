package com.tek.area.ui.home.tabs

import androidx.compose.foundation.border
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.Spacer
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.fillMaxWidth
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.filled.AddCircle
import androidx.compose.material.icons.filled.BarChart
import androidx.compose.material.icons.filled.CalendarMonth
import androidx.compose.material.icons.filled.CheckCircle
import androidx.compose.material.icons.filled.Cloud
import androidx.compose.material.icons.filled.CrisisAlert
import androidx.compose.material.icons.filled.DataObject
import androidx.compose.material.icons.filled.Headphones
import androidx.compose.material.icons.filled.Mail
import androidx.compose.material.icons.filled.MoreHoriz
import androidx.compose.material.icons.filled.Notifications
import androidx.compose.material.icons.filled.QuestionMark
import androidx.compose.material.icons.filled.SportsEsports
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material3.Button
import androidx.compose.material3.Card
import androidx.compose.material3.CardColors
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.material3.Switch
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import com.tek.area.R
import com.tek.area.data.model.Area
import com.tek.area.data.model.UserServiceStatus
import com.tek.area.ui.common.ElevatedCard
import com.tek.area.ui.theme.AREATheme

@Composable
fun StatCard(
    title: String,
    count: Int,
    icon: ImageVector,
    modifier: Modifier = Modifier
) {
    ElevatedCard(
        modifier = modifier,
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        )
    ) {
        Row(
            modifier = Modifier.padding(16.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(6.dp)
        ) {
            Column {
                Surface(
                    color = MaterialTheme.colorScheme.secondary,
                    shape = RoundedCornerShape(8.dp),
                    modifier = Modifier.size(34.dp)
                ) {
                    Icon(
                        imageVector = icon,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.primary,
                        modifier = Modifier.padding(4.dp)
                    )
                }
            }
            Column {
                Text(
                    text = count.toString(),
                    style = MaterialTheme.typography.titleLarge,
                    fontWeight = FontWeight.Bold,
                    modifier = Modifier.padding(start = 8.dp)
                )
                Text(
                    text = title,
                    style = MaterialTheme.typography.bodyMedium,
                    modifier = Modifier.padding(start = 8.dp)
                )
            }
        }
    }
}

fun getIconForService(serviceCode: String): ImageVector {
    return when (serviceCode.lowercase()) {
        "gmail" -> Icons.Filled.Mail
        "googlecalendar" -> Icons.Filled.CalendarMonth
        "googletask" -> Icons.Filled.CheckCircle
        "openweather" -> Icons.Filled.Cloud
        "spotify" -> Icons.Filled.Headphones
        "cron" -> Icons.Filled.DataObject
        "clashroyale" -> Icons.Filled.SportsEsports
        "notify" -> Icons.Filled.CrisisAlert
        "chess" -> Icons.Filled.MoreHoriz
        "google" -> Icons.Filled.AccountCircle
        "discord" -> Icons.Filled.Notifications
        "brawlstars" -> Icons.Filled.SportsEsports
        else -> Icons.Filled.QuestionMark
    }
}

@Composable
fun ServiceItemCard(service: UserServiceStatus, color: CardColors = CardDefaults.cardColors()) {
    val icon = remember(service.code) {
        getIconForService(service.code)
    }

    Card(
        colors = color
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically,
            horizontalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Icon(imageVector = icon, contentDescription = service.name)
            Text(
                text = service.name,
                style = MaterialTheme.typography.bodyLarge,
                fontWeight = FontWeight.Bold,
                modifier = Modifier.weight(1f)
            )
            StatusPill(isConnected = service.connected)
        }
    }
}

@Composable
fun StatusPill(isConnected: Boolean) {
    val text =
        if (isConnected) stringResource(R.string.home_service_connected) else stringResource(R.string.home_service_not_connected)
    val color =
        if (isConnected) MaterialTheme.colorScheme.primary else MaterialTheme.colorScheme.primaryContainer
    val textColor =
        if (isConnected) MaterialTheme.colorScheme.onPrimary else MaterialTheme.colorScheme.onPrimaryContainer

    Surface(
        color = color,
        shape = MaterialTheme.shapes.extraLarge
    ) {
        Text(
            text = text,
            color = textColor,
            style = MaterialTheme.typography.labelMedium,
            modifier = Modifier.padding(horizontal = 10.dp, vertical = 4.dp)
        )
    }
}

@Composable
fun AreaItemCard(area: Area, onToggle: (Boolean) -> Unit) {
    Card(
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.surface
        ),
        modifier = Modifier.border(
            width = 0.5.dp,
            color = Color.Black.copy(alpha = 0.1f),
            shape = RoundedCornerShape(8.dp)
        )
    ) {
        Row(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalAlignment = Alignment.CenterVertically
        ) {
            Column(
                modifier = Modifier.weight(1f),
                verticalArrangement = Arrangement.spacedBy(4.dp)
            ) {
                Text(
                    text = area.name,
                    fontWeight = FontWeight.Bold,
                    style = MaterialTheme.typography.bodyMedium
                )
                Text(
                    text = area.description.ifEmpty { stringResource(R.string.home_area_no_desc) },
                    style = MaterialTheme.typography.bodySmall,
                    color = Color.Gray
                )
            }
            Switch(checked = area.isEnabled, onCheckedChange = onToggle)
        }
    }
}

@Composable
fun HomeScreenContent(
    onNavigateToAreaCreation: () -> Unit,
    areasList: List<Area>,
    servicesList: List<UserServiceStatus>,
    onToggleArea: (Area, Boolean) -> Unit
) {
    val connectedServicesCount = servicesList.count { it.connected }
    val activeAreasCount = areasList.count { it.isEnabled }

    LazyColumn(
        modifier = Modifier
            .fillMaxSize()
            .padding(16.dp),
        verticalArrangement = Arrangement.spacedBy(16.dp)
    ) {
        item {
            Row(horizontalArrangement = Arrangement.spacedBy(16.dp)) {
                StatCard(
                    title = stringResource(R.string.home_stat_services),
                    count = connectedServicesCount,
                    icon = Icons.Default.BarChart,
                    modifier = Modifier.weight(1f)
                )
                StatCard(
                    title = stringResource(R.string.home_stat_active_areas),
                    count = activeAreasCount,
                    icon = Icons.Outlined.Bolt,
                    modifier = Modifier.weight(1f)
                )
            }
        }

        item {
            ElevatedCard(
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surface
                ),
                modifier = Modifier.fillMaxWidth()
            ) {
                Column(
                    modifier = Modifier
                        .padding(16.dp)
                        .fillMaxWidth(),
                    horizontalAlignment = Alignment.CenterHorizontally
                ) {
                    Icon(
                        imageVector = Icons.Default.AddCircle,
                        contentDescription = null,
                        tint = MaterialTheme.colorScheme.secondary,
                        modifier = Modifier.size(64.dp)
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        stringResource(R.string.home_create_new_automation),
                        style = MaterialTheme.typography.titleLarge
                    )
                    Spacer(Modifier.height(8.dp))
                    Text(
                        stringResource(R.string.home_create_new_automation_desc),
                        style = MaterialTheme.typography.bodyMedium
                    )
                    Spacer(Modifier.height(16.dp))
                    Button(
                        onClick = onNavigateToAreaCreation,
                        modifier = Modifier.fillMaxWidth(),
                        shape = RoundedCornerShape(12.dp)
                    ) {
                        Icon(imageVector = Icons.Default.Add, contentDescription = null)
                        Text(stringResource(R.string.home_create_area_button))
                    }
                }
            }
        }

        item {
            ElevatedCard(
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surface
                )
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp, start = 16.dp)
                ) {
                    Icon(
                        imageVector = Icons.Default.BarChart,
                        contentDescription = null,
                    )
                    Spacer(
                        modifier = Modifier.width(8.dp)
                    )
                    Text(
                        stringResource(R.string.home_connected_services),
                        style = MaterialTheme.typography.titleMedium
                    )
                }
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    servicesList.forEach { service ->
                        ServiceItemCard(
                            service = service,
                            color = CardDefaults.cardColors(
                                containerColor = MaterialTheme.colorScheme.secondary
                            )
                        )
                    }
                }
            }
        }

        item {
            ElevatedCard(
                colors = CardDefaults.cardColors(
                    containerColor = MaterialTheme.colorScheme.surface
                ),
                modifier = Modifier.padding(bottom = 4.dp)
            ) {
                Row(
                    verticalAlignment = Alignment.CenterVertically,
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(top = 12.dp, start = 16.dp)
                ) {
                    Icon(
                        imageVector = Icons.Outlined.Bolt,
                        contentDescription = null,
                    )
                    Spacer(
                        modifier = Modifier.width(8.dp)
                    )
                    Text(
                        stringResource(R.string.home_your_areas),
                        style = MaterialTheme.typography.titleMedium
                    )
                }
                Column(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(16.dp),
                    verticalArrangement = Arrangement.spacedBy(8.dp)
                ) {
                    areasList.forEach { area ->
                        AreaItemCard(
                            area = area,
                            onToggle = { isEnabled -> onToggleArea(area, isEnabled) }
                        )
                    }
                }
            }
        }
    }
}

@Preview(showBackground = true, widthDp = 380)
@Composable
fun HomeScreenContentPreview() {
    AREATheme {
        HomeScreenContent(
            onNavigateToAreaCreation = {},
            areasList = listOf(
                Area(
                    1,
                    1,
                    "AREA 1",
                    "This is the first AREA",
                    true,
                    "N/A",
                    "N/A",
                    "N/A"
                ),
                Area(
                    2,
                    1,
                    "AREA 2",
                    "",
                    false,
                    "N/A",
                    "N/A",
                    "N/A"
                )
            ),
            onToggleArea = { _, _ -> },
            servicesList = listOf(
                UserServiceStatus(
                    "gmail",
                    "Gmail",
                    true
                ),
                UserServiceStatus(
                    "googlecalendar",
                    "Google Calendar",
                    false
                ),
                UserServiceStatus(
                    "googletask",
                    "Google Tasks",
                    true
                )
            )
        )
    }
}