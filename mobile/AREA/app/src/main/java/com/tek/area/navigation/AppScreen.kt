package com.tek.area.navigation

sealed class AppScreen(val route: String) {
    object Onboarding : AppScreen("onboarding")
    object Auth : AppScreen("auth")
    object Home : AppScreen("home")
    object EditArea : AppScreen("editArea/{areaId}") {
        fun createRoute(areaId: Int) = "editArea/$areaId"
    }
}