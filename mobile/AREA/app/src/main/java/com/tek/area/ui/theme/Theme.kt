package com.tek.area.ui.theme

import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.darkColorScheme
import androidx.compose.material3.lightColorScheme
import androidx.compose.runtime.Composable
import androidx.compose.ui.graphics.Color

private val LightColorScheme = lightColorScheme(
    primary = MediumPurple,
    onPrimary = Color.White,
    primaryContainer = GrayPurple,
    onPrimaryContainer = DarkPurple,

    secondary = LightGray,
    onSecondary = DarkPurple,
    secondaryContainer = LightGreen,
    onSecondaryContainer = DarkPurple,

    background = LightGreen,
    onBackground = DarkPurple,
    surface = Color.White,
    onSurface = DarkPurple,
    surfaceVariant = LightGray,
    onSurfaceVariant = DarkPurple,

    error = Color(0xFFBA1A1A),
    onError = Color.White
)

private val DarkColorScheme = darkColorScheme(
    primary = GrayPurple,
    onPrimary = DarkPurple,
    primaryContainer = MediumPurple,
    onPrimaryContainer = LightGreen,

    secondary = MediumPurple,
    onSecondary = LightGreen,
    secondaryContainer = DarkPurple,
    onSecondaryContainer = LightGray,

    background = DarkPurple,
    onBackground = LightGreen,
    surface = Color(0xFF1C1B1F),
    onSurface = LightGreen,
    surfaceVariant = MediumPurple,
    onSurfaceVariant = LightGray,

    error = Color(0xFFFFB4AB),
    onError = Color(0xFF690005)
)

@Composable
fun AREATheme(
    darkTheme: Boolean = isSystemInDarkTheme(),
    content: @Composable () -> Unit
) {
    val colorScheme = if (darkTheme) {
        DarkColorScheme
    } else {
        LightColorScheme
    }

    MaterialTheme(
        colorScheme = colorScheme,
        typography = Typography,
        content = content
    )
}
