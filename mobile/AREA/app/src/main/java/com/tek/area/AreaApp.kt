package com.tek.area

import android.app.Activity
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.remember
import androidx.compose.ui.platform.LocalContext
import androidx.lifecycle.viewmodel.compose.viewModel
import androidx.navigation.NavType
import androidx.navigation.compose.NavHost
import androidx.navigation.compose.composable
import androidx.navigation.compose.rememberNavController
import androidx.navigation.navArgument
import com.tek.area.data.network.AuthApi
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.preferences.OnboardingPreferences
import com.tek.area.data.repository.AuthRepository
import com.tek.area.navigation.AppScreen
import com.tek.area.ui.auth.AuthScreen
import com.tek.area.ui.common.LoadingScreen
import com.tek.area.ui.edit_area.EditAreaScreen
import com.tek.area.ui.home.HomeScreen
import com.tek.area.ui.onboarding.OnboardingScreen

@Composable
fun AreaApp() {
    val navController = rememberNavController()

    val context = LocalContext.current
    val authPreferences = remember { AuthPreferences(context) }
    val onboardingPreferences = remember { OnboardingPreferences(context) }
    val authRepository = remember { AuthRepository(AuthApi(), authPreferences) }

    val mainViewModel: MainViewModel = viewModel(
        factory = MainViewModelFactory(
            onboardingPreferences,
            authPreferences,
            authRepository
        )
    )

    val startState by mainViewModel.startState.collectAsState()

    val startDestination = when (startState) {
        is AppStartState.NeedsOnboarding -> AppScreen.Onboarding.route
        is AppStartState.NeedsAuthentication -> AppScreen.Auth.route
        is AppStartState.Authenticated -> AppScreen.Home.route
        else -> "loading"
    }

    LaunchedEffect(Unit) {
        val activity = context as? Activity
        val intentData = activity?.intent?.data

        if (intentData != null &&
            intentData.scheme == "com.tek.area" &&
            intentData.host == "auth" &&
            intentData.path == "/callback"
        ) {

            val token = intentData.getQueryParameter("token")

            if (!token.isNullOrBlank()) {
                authPreferences.setUserToken(token)
                activity.intent = null
                navController.navigate(AppScreen.Home.route) {
                    popUpTo(0)
                }
            }
        }
    }

    if (startDestination == "loading") {
        LoadingScreen()
    } else {
        NavHost(navController = navController, startDestination = startDestination) {
            composable(route = AppScreen.Onboarding.route) {
                OnboardingScreen(
                    onComplete = {
                        navController.navigate(AppScreen.Auth.route) {
                            popUpTo(AppScreen.Onboarding.route) { inclusive = true }
                        }
                    }
                )
            }

            composable(route = AppScreen.Auth.route) {
                AuthScreen(
                    onLoginSuccess = {
                        navController.navigate(AppScreen.Home.route) {
                            popUpTo(0)
                        }
                    }
                )
            }

            composable(route = AppScreen.Home.route) {
                HomeScreen(
                    onLogout = {
                        navController.navigate(AppScreen.Auth.route) {
                            popUpTo(AppScreen.Onboarding.route) { inclusive = true }
                        }
                    },
                    onNavigateToEditArea = { areaId ->
                        navController.navigate(AppScreen.EditArea.createRoute(areaId))
                    }
                )
            }

            composable(
                route = AppScreen.EditArea.route,
                arguments = listOf(navArgument("areaId") { type = NavType.IntType })
            ) {
                EditAreaScreen(
                    onNavigateBack = { navController.popBackStack() }
                )
            }
        }
    }
}
