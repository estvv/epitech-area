package com.tek.area

import androidx.compose.material3.Text
import androidx.compose.runtime.Composable
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.setValue
import androidx.compose.ui.platform.LocalContext
import com.tek.area.data.preferences.OnboardingPreferences
import com.tek.area.ui.onboarding.OnboardingScreen

@Composable
fun AreaApp() {
    val context = LocalContext.current
    val onboardingPrefs = remember { OnboardingPreferences(context) }
    var showOnboarding by remember {
        mutableStateOf(!onboardingPrefs.isOnboardingCompleted())
    }

    if (showOnboarding) {
        OnboardingScreen(
            onComplete = {
                showOnboarding = false
            }
        )
    } else {
        MainScreen() // Add login page here later
    }
}

@Composable
fun MainScreen() {
    Text("Main App Content")
}
