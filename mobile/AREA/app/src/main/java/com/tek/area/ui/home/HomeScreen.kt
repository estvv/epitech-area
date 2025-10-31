package com.tek.area.ui.home

import android.os.Bundle
import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.foundation.layout.Arrangement
import androidx.compose.foundation.layout.Box
import androidx.compose.foundation.layout.Column
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.foundation.layout.padding
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.filled.Add
import androidx.compose.material.icons.outlined.Bolt
import androidx.compose.material.icons.outlined.Home
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.ExperimentalMaterial3Api
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.NavigationBar
import androidx.compose.material3.NavigationBarItem
import androidx.compose.material3.NavigationBarItemDefaults
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TopAppBar
import androidx.compose.material3.TopAppBarDefaults
import androidx.compose.material3.surfaceColorAtElevation
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableIntStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import androidx.lifecycle.viewmodel.compose.viewModel
import com.tek.area.R
import com.tek.area.data.network.ApiResult
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.ui.home.tabs.AREAsScreenContent
import com.tek.area.ui.home.tabs.HomeScreenContent
import com.tek.area.ui.home.tabs.ProfileScreenContent
import com.tek.area.ui.home.tabs.create_area.CreateAreaScreen
import com.tek.area.ui.home.tabs.create_area.CreateAreaViewModel
import com.tek.area.ui.theme.AREATheme

data class BottomNavItem(
    val title: String,
    val contentTile: String,
    val contentDescription: String,
    val icon: ImageVector
)

@OptIn(ExperimentalMaterial3Api::class)
@Composable
fun HomeScreen(
    homeViewModel: HomeViewModel = viewModel(),
    createAreaViewModel: CreateAreaViewModel = viewModel(),
    onLogout: () -> Unit = {},
    onNavigateToEditArea: (Int) -> Unit
) {
    val items = listOf(
        BottomNavItem(
            stringResource(R.string.home_bottom_nav_home),
            stringResource(R.string.home_title_dashboard),
            stringResource(R.string.home_desc_dashboard),
            Icons.Outlined.Home
        ),
        BottomNavItem(
            stringResource(R.string.home_bottom_nav_areas),
            stringResource(R.string.home_title_areas),
            stringResource(R.string.home_desc_areas),
            Icons.Outlined.Bolt
        ),
        BottomNavItem(
            stringResource(R.string.home_bottom_nav_create),
            stringResource(R.string.home_title_create),
            stringResource(R.string.home_desc_create),
            Icons.Default.Add
        ),
//        BottomNavItem(
//            stringResource(R.string.home_bottom_nav_activity),
//            stringResource(R.string.home_title_activity),
//            stringResource(R.string.home_desc_activity),
//            Icons.Outlined.Notifications
//        ),
        BottomNavItem(
            stringResource(R.string.home_bottom_nav_profile),
            stringResource(R.string.home_title_profile),
            stringResource(R.string.home_desc_profile),
            Icons.Outlined.Person
        )
    )

    var selectedItemIndex by rememberSaveable {
        mutableIntStateOf(0)
    }

    val areasState by homeViewModel.areasState.collectAsState()
    val userInfo by homeViewModel.userInfo.collectAsState()
    val profileUpdateState by homeViewModel.profileUpdateState.collectAsState()
    val servicesState by homeViewModel.servicesState.collectAsState()
    val serviceUpdateState by homeViewModel.serviceUpdateState.collectAsState()
    val snackbarHostState = remember { SnackbarHostState() }
    val context = LocalContext.current

    val authPreferences = remember(context) { AuthPreferences(context) }

    LaunchedEffect(selectedItemIndex) {
        if (intArrayOf(0, 1).contains(selectedItemIndex)) {
            homeViewModel.getAreas()
        }
        if (selectedItemIndex != 2) {
            createAreaViewModel.resetState()
        }
    }

    LaunchedEffect(profileUpdateState, serviceUpdateState) {
        when (val state = profileUpdateState) {
            is ProfileUpdateState.Success -> {
                snackbarHostState.showSnackbar(context.getString(R.string.profile_update_success))
                homeViewModel.clearProfileUpdateState()
            }

            is ProfileUpdateState.Error -> {
                snackbarHostState.showSnackbar(
                    context.getString(
                        R.string.profile_update_error,
                        state.message
                    )
                )
                homeViewModel.clearProfileUpdateState()
            }

            else -> {}
        }

        when (val state = serviceUpdateState) {
            is ServiceUpdateState.Success -> {
                snackbarHostState.showSnackbar(context.getString(R.string.service_update_success))
                homeViewModel.clearServiceUpdateState()
            }

            is ServiceUpdateState.Error -> {
                snackbarHostState.showSnackbar(
                    context.getString(
                        R.string.service_update_error,
                        state.message
                    )
                )
                homeViewModel.clearServiceUpdateState()
            }

            else -> {}
        }

        when (val state = serviceUpdateState) {
            is ServiceUpdateState.Success -> {
                snackbarHostState.showSnackbar(state.message)
                homeViewModel.clearServiceUpdateState()
            }

            is ServiceUpdateState.Error -> {
                snackbarHostState.showSnackbar(
                    context.getString(
                        R.string.service_update_error,
                        state.message
                    )
                )
                homeViewModel.clearServiceUpdateState()
            }

            else -> {}
        }
    }

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) },
        topBar = {
            TopAppBar(
                title = {
                    Column(
                        modifier = Modifier
                            .padding(bottom = 12.dp),
                        verticalArrangement = Arrangement.spacedBy(2.dp)
                    ) {
                        Text(
                            text = items[selectedItemIndex].contentTile,
                            style = MaterialTheme.typography.titleLarge,
                            fontWeight = FontWeight.Bold,
                            modifier = Modifier.padding(start = 8.dp),
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                        Text(
                            text = items[selectedItemIndex].contentDescription,
                            style = MaterialTheme.typography.bodyMedium,
                            modifier = Modifier.padding(start = 8.dp),
                            color = MaterialTheme.colorScheme.onPrimary
                        )
                    }
                },
                colors = TopAppBarDefaults.topAppBarColors(
                    containerColor = MaterialTheme.colorScheme.primary
                )
            )
        },
        bottomBar = {
            NavigationBar(
                containerColor = MaterialTheme.colorScheme.surface
            ) {
                items.forEachIndexed { index, item ->
                    val isSelected = selectedItemIndex == index

                    NavigationBarItem(
                        selected = isSelected,
                        onClick = { selectedItemIndex = index },
                        label = { Text(item.title) },
                        icon = {
                            Icon(
                                imageVector = item.icon,
                                contentDescription = item.title
                            )
                        },
                        colors = NavigationBarItemDefaults.colors(
                            selectedIconColor = MaterialTheme.colorScheme.primary,
                            selectedTextColor = MaterialTheme.colorScheme.primary,
                            indicatorColor = MaterialTheme.colorScheme.surfaceColorAtElevation(
                                36.dp
                            )
                        )
                    )
                }
            }
        }
    ) { innerPadding ->
        Box(
            modifier = Modifier
                .fillMaxSize()
                .padding(innerPadding),
            contentAlignment = Alignment.Center
        ) {
            when (selectedItemIndex) {
                0 -> {
                    val areasData = areasState
                    val servicesData = servicesState

                    if (areasData is AreasUiState.Loading || servicesData is ApiResult.Error && servicesData.message == "Loading...") {
                        CircularProgressIndicator()
                    } else if (areasData is AreasUiState.Error) {
                        Text(text = areasData.message)
                    } else if (servicesData is ApiResult.Error) {
                        Text(text = servicesData.message)
                    } else if (areasData is AreasUiState.Success && servicesData is ApiResult.Success) {
                        HomeScreenContent(
                            onNavigateToAreaCreation = {
                                selectedItemIndex = 2
                            },
                            areasList = areasData.areas,
                            servicesList = servicesData.data,
                            onToggleArea = { area, isEnabled ->
                                homeViewModel.toggleArea(area.id, isEnabled)
                            }
                        )
                    }
                }

                1 -> {
                    when (val state = areasState) {
                        is AreasUiState.Loading -> {
                            CircularProgressIndicator()
                        }

                        is AreasUiState.Success -> {
                            AREAsScreenContent(
                                areasList = state.areas,
                                onToggleArea = { area, isEnabled ->
                                    homeViewModel.toggleArea(area.id, isEnabled)
                                },
                                onDeleteArea = { area ->
                                    homeViewModel.deleteArea(area)
                                },
                                onEditArea = { area ->
                                    onNavigateToEditArea(area.id)
                                }
                            )
                        }

                        is AreasUiState.Error -> {
                            Text(text = state.message)
                        }
                    }
                }

                2 -> CreateAreaScreen(
                    viewModel = createAreaViewModel,
                    servicesState = servicesState,
                    onNavigateBack = { selectedItemIndex = 0 }
                )

                // 3 -> Text(stringResource(R.string.home_screen_activity))
                3 -> {
                    ProfileScreenContent(
                        userInfo = userInfo,
                        servicesState = servicesState,
                        profileUpdateState = profileUpdateState,
                        onLogout = {
                            homeViewModel.logout()
                            onLogout()
                        },
                        onProfileUpdate = { name, password ->
                            homeViewModel.updateProfile(
                                name,
                                password
                            )
                        },
                        onSaveApiKey = { serviceCode, apiKey ->
                            homeViewModel.saveApiKey(serviceCode, apiKey)
                        },
                        onConnectOAuth = { serviceCode ->
                            val baseUrl = authPreferences.getApiBaseUrl()
                            val url =
                                "${baseUrl}/api/services/$serviceCode/login?platform=mobile"
                            val token = authPreferences.getUserToken() ?: ""

                            authPreferences.setPendingOAuthService(null)
                            try {
                                val customTabsIntent = CustomTabsIntent.Builder().build()
                                val headersBundle = Bundle().apply {
                                    putString("Cookie", "authcookie=$token")
                                }
                                customTabsIntent.intent.putExtra(
                                    android.provider.Browser.EXTRA_HEADERS,
                                    headersBundle
                                )
                                customTabsIntent.launchUrl(context, url.toUri())
                            } catch (_: Exception) {
                            }
                        },
                        onDisconnectService = { serviceCode ->
                            homeViewModel.disconnectService(serviceCode)
                        }
                    )
                }
            }
        }
    }
}

@Preview(showBackground = true)
@Composable
fun HomeScreenPreview() {
    AREATheme {
        HomeScreen(onNavigateToEditArea = {})
    }
}
