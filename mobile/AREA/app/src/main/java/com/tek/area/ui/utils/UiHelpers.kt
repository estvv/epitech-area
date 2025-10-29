package com.tek.area.ui.utils

import android.text.format.DateUtils
import androidx.compose.foundation.layout.Row
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.AccountCircle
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
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.remember
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.unit.dp
import java.time.Instant
import java.time.format.DateTimeParseException
import java.util.Locale

/**
 * Maps a service code string to a corresponding Material Icon.
 */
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
        // Add other mappings as needed
        else -> Icons.Filled.QuestionMark // Default for unknown
    }
}

/**
 * Splits an action/reaction code (e.g., "gmail.newMail") into its service display name
 * (e.g., "Gmail") and description part (e.g., "NewMail").
 */
fun getCodeParts(code: String?): Pair<String, String> {
    if (code.isNullOrBlank()) {
        return Pair("N/A", "N/A")
    }
    val parts = code.split('.')
    val serviceCode = parts.getOrNull(0) ?: "N/A"
    val serviceDisplay = serviceCode.replaceFirstChar {
        if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString()
    }
    val desc = parts.getOrNull(1)?.replaceFirstChar {
        if (it.isLowerCase()) it.titlecase(Locale.getDefault()) else it.toString()
    } ?: "N/A"
    return Pair(serviceDisplay, desc)
}

/**
 * Parses an ISO 8601 timestamp and displays it as a relative time string (e.g., "5 minutes ago").
 */
@Composable
fun FormattedRelativeTime(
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