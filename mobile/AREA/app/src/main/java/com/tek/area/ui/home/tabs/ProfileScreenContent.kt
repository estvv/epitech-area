package com.tek.area.ui.home.tabs

import androidx.browser.customtabs.CustomTabsIntent
import androidx.compose.foundation.background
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
import androidx.compose.foundation.layout.width
import androidx.compose.foundation.lazy.LazyColumn
import androidx.compose.foundation.shape.CircleShape
import androidx.compose.foundation.shape.RoundedCornerShape
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.automirrored.filled.Logout
import androidx.compose.material.icons.outlined.ChevronRight
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material.icons.outlined.Settings
import androidx.compose.material.icons.outlined.Shield
import androidx.compose.material.icons.outlined.Visibility
import androidx.compose.material.icons.outlined.VisibilityOff
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.IconButton
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Surface
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
import androidx.compose.ui.draw.alpha
import androidx.compose.ui.draw.clip
import androidx.compose.ui.graphics.Color
import androidx.compose.ui.graphics.vector.ImageVector
import androidx.compose.ui.input.pointer.pointerInput
import androidx.compose.ui.platform.LocalContext
import androidx.compose.ui.platform.LocalFocusManager
import androidx.compose.ui.res.stringResource
import androidx.compose.ui.text.font.FontWeight
import androidx.compose.ui.text.input.ImeAction
import androidx.compose.ui.text.input.KeyboardType
import androidx.compose.ui.text.input.PasswordVisualTransformation
import androidx.compose.ui.text.input.VisualTransformation
import androidx.compose.ui.tooling.preview.Preview
import androidx.compose.ui.unit.Dp
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import com.tek.area.R
import com.tek.area.data.model.UserServiceStatus
import com.tek.area.data.network.ApiResult
import com.tek.area.ui.common.ElevatedCard
import com.tek.area.ui.home.ProfileUpdateState
import com.tek.area.ui.home.UserInfo
import com.tek.area.ui.theme.AREATheme
import com.tek.area.ui.utils.getIconForService

@Composable
fun SectionCard(
    title: String = "",
    icon: ImageVector,
    content: @Composable () -> Unit = {}
) {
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
                imageVector = icon,
                contentDescription = null,
            )
            Spacer(
                modifier = Modifier.width(8.dp)
            )
            Text(
                text = title,
                style = MaterialTheme.typography.titleMedium
            )
        }
        Box(
            modifier = Modifier
                .fillMaxWidth()
                .padding(16.dp)
        ) {
            content()
        }
    }
}

@Composable
fun CircleInitialAvatar(
    initials: String,
    modifier: Modifier = Modifier,
    size: Dp = 50.dp,
) {
    Box(
        contentAlignment = Alignment.Center,
        modifier = modifier
            .size(size)
            .clip(CircleShape)
            .background(Color.LightGray)
    ) {
        Text(
            text = initials,
            style = MaterialTheme.typography.titleLarge,
            color = MaterialTheme.colorScheme.onSecondary
        )
    }
}

@Composable
fun ServiceCard(
    service: UserServiceStatus,
    onSaveApiKey: (String, String) -> Unit,
    onConnectOAuth: (String) -> Unit,
    onDisconnect: (String) -> Unit
) {
    val icon = remember(service.code) {
        getIconForService(service.code)
    }

    var apiKey by rememberSaveable { mutableStateOf("") }
    var showApiKey by rememberSaveable { mutableStateOf(false) }

    Card(
        colors = CardDefaults.cardColors(
            containerColor = MaterialTheme.colorScheme.secondary
        )
    ) {
        Column(
            modifier = Modifier
                .fillMaxWidth()
                .padding(horizontal = 16.dp, vertical = 12.dp),
            verticalArrangement = Arrangement.spacedBy(12.dp)
        ) {
            Row(
                modifier = Modifier.fillMaxWidth(),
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

                if (service.authType != "none") {
                    Button(
                        onClick = {
                            if (!service.connected) {
                                if (service.authType == "oauth2") {
                                    onConnectOAuth(service.globalServiceCode)
                                }
                            } else {
                                onDisconnect(service.globalServiceCode)
                            }
                        },
                        shape = RoundedCornerShape(24.dp),
                        colors = ButtonDefaults.buttonColors(
                            containerColor = if (service.connected) {
                                MaterialTheme.colorScheme.surface
                            } else {
                                MaterialTheme.colorScheme.primary
                            }
                        ),
                        modifier = if (service.authType == "api_key" && !service.connected) Modifier.alpha(
                            0f
                        ) else Modifier,
                        enabled = !(service.authType == "api_key" && !service.connected)
                    ) {
                        Text(
                            text = if (service.connected)
                                stringResource(R.string.profile_button_disconnect)
                            else
                                stringResource(R.string.profile_button_connect),
                            color = if (service.connected) {
                                MaterialTheme.colorScheme.onBackground
                            } else {
                                MaterialTheme.colorScheme.onPrimary
                            }
                        )
                    }
                } else {
                    Button(
                        onClick = {},
                        shape = RoundedCornerShape(24.dp),
                        modifier = Modifier.alpha(0f)
                    ) {}
                }
            }

            if (service.authType == "api_key" && !service.connected) {
                OutlinedTextField(
                    value = apiKey,
                    onValueChange = { apiKey = it },
                    label = { Text(stringResource(R.string.profile_label_api_key)) },
                    modifier = Modifier.fillMaxWidth(),
                    singleLine = true,
                    visualTransformation = if (showApiKey) VisualTransformation.None else PasswordVisualTransformation(),
                    keyboardOptions = KeyboardOptions(
                        keyboardType = KeyboardType.Password,
                        imeAction = ImeAction.Done
                    ),
                    trailingIcon = {
                        IconButton(onClick = { showApiKey = !showApiKey }) {
                            Icon(
                                imageVector = if (showApiKey) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility,
                                contentDescription = stringResource(R.string.profile_show_password)
                            )
                        }
                    }
                )
                Button(
                    onClick = { onSaveApiKey(service.code, apiKey) },
                    enabled = apiKey.isNotBlank(),
                    modifier = Modifier.fillMaxWidth()
                ) {
                    Text(stringResource(R.string.profile_button_save))
                }
            }
        }
    }
}

@Composable
fun ProfileScreenContent(
    userInfo: UserInfo?,
    servicesState: ApiResult<List<UserServiceStatus>>,
    profileUpdateState: ProfileUpdateState,
    onLogout: () -> Unit,
    onProfileUpdate: (String, String) -> Unit,
    onSaveApiKey: (String, String) -> Unit,
    onConnectOAuth: (String) -> Unit,
    onDisconnectService: (String) -> Unit
) {
    val currentUserNameState =
        rememberSaveable(userInfo?.name) { mutableStateOf(userInfo?.name ?: "") }
    var currentUserName by currentUserNameState
    val userEmail = userInfo?.email ?: "..."
    var newPassword by rememberSaveable { mutableStateOf("") }
    var confirmPassword by rememberSaveable { mutableStateOf("") }
    var showPassword by rememberSaveable { mutableStateOf(false) }

    var serviceToDisconnect by remember { mutableStateOf<UserServiceStatus?>(null) }

    LaunchedEffect(userInfo) {
        currentUserName = userInfo?.name ?: ""
    }

    val arePasswordsMatching by remember(newPassword, confirmPassword) {
        derivedStateOf { newPassword == confirmPassword }
    }

    val isSaveEnabled by remember(
        currentUserName,
        newPassword,
        confirmPassword,
        profileUpdateState,
        userInfo
    ) {
        derivedStateOf {
            val nameChanged = currentUserName != (userInfo?.name ?: "")
            val passwordIsValid = newPassword.isNotBlank() && arePasswordsMatching
            (nameChanged || passwordIsValid) && profileUpdateState !is ProfileUpdateState.Loading
        }
    }

    val initials = currentUserName.trim().splitToSequence(" ", limit = 2)
        .map { it.firstOrNull() ?: ' ' }
        .joinToString("").uppercase()

    val focusManager = LocalFocusManager.current
    val context = LocalContext.current

    LazyColumn(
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

        item {
            SectionCard(
                title = stringResource(R.string.profile_section_information),
                icon = Icons.Outlined.Person,
                content = {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(16.dp)
                    ) {
                        Row(
                            verticalAlignment = Alignment.CenterVertically,
                            modifier = Modifier.fillMaxWidth(),
                            horizontalArrangement = Arrangement.spacedBy(16.dp)
                        ) {
                            Column {
                                CircleInitialAvatar(initials)
                            }
                            Column {
                                Text(
                                    text = currentUserName,
                                    style = MaterialTheme.typography.titleMedium,
                                    fontWeight = FontWeight.Bold
                                )
                                Text(
                                    text = userEmail,
                                    style = MaterialTheme.typography.bodySmall,
                                    color = Color.Gray
                                )
                            }
                        }
                        OutlinedTextField(
                            value = currentUserName,
                            onValueChange = { currentUserName = it },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                            label = { Text(text = stringResource(R.string.profile_label_user_name)) },
                            keyboardActions = KeyboardActions(
                                onNext = { focusManager.clearFocus() }
                            ),
                            keyboardOptions = KeyboardOptions(imeAction = ImeAction.Done)
                        )

                        OutlinedTextField(
                            value = newPassword,
                            onValueChange = { newPassword = it },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                            label = { Text(text = stringResource(R.string.profile_label_user_new_password)) },
                            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            keyboardOptions = KeyboardOptions(
                                imeAction = ImeAction.Next,
                                keyboardType = KeyboardType.Password
                            ),
                            trailingIcon = {
                                IconButton(onClick = { showPassword = !showPassword }) {
                                    Icon(
                                        imageVector = if (showPassword) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility,
                                        contentDescription = stringResource(R.string.profile_show_password)
                                    )
                                }
                            }
                        )
                        OutlinedTextField(
                            value = confirmPassword,
                            onValueChange = { confirmPassword = it },
                            singleLine = true,
                            modifier = Modifier.fillMaxWidth(),
                            label = { Text(text = stringResource(R.string.profile_label_user_new_password_confirm)) },
                            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            keyboardOptions = KeyboardOptions(
                                imeAction = ImeAction.Done,
                                keyboardType = KeyboardType.Password
                            ),
                            keyboardActions = KeyboardActions(
                                onDone = {
                                    focusManager.clearFocus()
                                }
                            ),
                            isError = !arePasswordsMatching && confirmPassword.isNotEmpty(),
                            supportingText = {
                                if (!arePasswordsMatching && confirmPassword.isNotEmpty()) {
                                    Text(stringResource(R.string.profile_passwords_do_not_match))
                                }
                            },
                            trailingIcon = {
                                IconButton(onClick = { showPassword = !showPassword }) {
                                    Icon(
                                        imageVector = if (showPassword) Icons.Outlined.VisibilityOff else Icons.Outlined.Visibility,
                                        contentDescription = stringResource(R.string.profile_show_password)
                                    )
                                }
                            }
                        )

                        Button(
                            onClick = {
                                focusManager.clearFocus()
                                onProfileUpdate(currentUserName, newPassword)
                            },
                            enabled = isSaveEnabled,
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            if (profileUpdateState is ProfileUpdateState.Loading) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(24.dp),
                                    color = MaterialTheme.colorScheme.onPrimary
                                )
                            } else {
                                Text(text = stringResource(R.string.profile_button_save_changes))
                            }
                        }
                    }
                }
            )
        }

        item {
            SectionCard(
                title = stringResource(R.string.profile_section_connected_services),
                icon = Icons.Outlined.Settings,
                content = {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        when (servicesState) {
                            is ApiResult.Success -> {
                                servicesState.data.forEach { service ->
                                    ServiceCard(
                                        service = service,
                                        onSaveApiKey = onSaveApiKey,
                                        onConnectOAuth = onConnectOAuth,
                                        onDisconnect = {
                                            serviceToDisconnect = service
                                        }
                                    )
                                }
                            }

                            is ApiResult.Error -> {
                                Text(
                                    text = "Error loading services: ${servicesState.message}",
                                    color = MaterialTheme.colorScheme.error
                                )
                            }
                        }
                    }
                }
            )
        }

        item {
            SectionCard(
                title = stringResource(R.string.profile_section_account),
                icon = Icons.Outlined.Shield,
                content = {
                    Column(
                        verticalArrangement = Arrangement.spacedBy(12.dp)
                    ) {
                        Surface(
                            onClick = {
                                val url =
                                    "https://healthy-helenium-892.notion.site/Terms-and-conditions-29b6e0cfb3b880e08807d480e6c66480"

                                try {
                                    val customTabsIntent = CustomTabsIntent.Builder().build()
                                    customTabsIntent.launchUrl(context, url.toUri())
                                } catch (_: Exception) {
                                }
                            },
                            color = MaterialTheme.colorScheme.background,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.Shield,
                                    tint = MaterialTheme.colorScheme.onBackground,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(modifier = Modifier.size(8.dp))
                                Text(
                                    text = stringResource(R.string.profile_link_private_policy),
                                    color = MaterialTheme.colorScheme.onBackground,
                                    style = MaterialTheme.typography.bodyLarge
                                )
                                Spacer(modifier = Modifier.weight(1f))
                                Icon(
                                    imageVector = Icons.Outlined.ChevronRight,
                                    tint = MaterialTheme.colorScheme.onBackground,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                        Surface(
                            onClick = {
                                val url =
                                    "https://healthy-helenium-892.notion.site/Terms-and-conditions-29b6e0cfb3b880e08807d480e6c66480"

                                try {
                                    val customTabsIntent = CustomTabsIntent.Builder().build()
                                    customTabsIntent.launchUrl(context, url.toUri())
                                } catch (_: Exception) {
                                }
                            },
                            color = MaterialTheme.colorScheme.background,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically
                            ) {
                                Icon(
                                    imageVector = Icons.Outlined.Shield,
                                    tint = MaterialTheme.colorScheme.onBackground,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(modifier = Modifier.size(8.dp))
                                Text(
                                    text = stringResource(R.string.profile_link_terms_of_service),
                                    color = MaterialTheme.colorScheme.onBackground,
                                    style = MaterialTheme.typography.bodyLarge
                                )
                                Spacer(modifier = Modifier.weight(1f))
                                Icon(
                                    imageVector = Icons.Outlined.ChevronRight,
                                    tint = MaterialTheme.colorScheme.onBackground,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                            }
                        }
                        HorizontalDivider(thickness = 1.dp)
                        Surface(
                            onClick = onLogout,
                            color = MaterialTheme.colorScheme.error,
                            shape = RoundedCornerShape(8.dp),
                            modifier = Modifier
                                .fillMaxWidth()
                        ) {
                            Row(
                                modifier = Modifier
                                    .fillMaxWidth()
                                    .padding(12.dp),
                                verticalAlignment = Alignment.CenterVertically,
                                horizontalArrangement = Arrangement.Center
                            ) {
                                Icon(
                                    imageVector = Icons.AutoMirrored.Filled.Logout,
                                    tint = MaterialTheme.colorScheme.onError,
                                    contentDescription = null,
                                    modifier = Modifier.size(20.dp)
                                )
                                Spacer(modifier = Modifier.size(8.dp))
                                Text(
                                    text = stringResource(R.string.profile_logout_button),
                                    color = MaterialTheme.colorScheme.onError,
                                    style = MaterialTheme.typography.bodyLarge
                                )
                            }
                        }
                    }
                }
            )
        }
    }

    serviceToDisconnect?.let { service ->
        AlertDialog(
            onDismissRequest = { serviceToDisconnect = null },
            title = {
                Text(
                    stringResource(
                        R.string.service_disconnect_confirm_title,
                        service.name
                    )
                )
            },
            text = { Text(stringResource(R.string.service_disconnect_confirm_text, service.name)) },
            confirmButton = {
                Button(
                    onClick = {
                        onDisconnectService(service.code)
                        serviceToDisconnect = null
                    },
                    colors = ButtonDefaults.buttonColors(containerColor = MaterialTheme.colorScheme.error)
                ) {
                    Text(stringResource(R.string.service_disconnect_confirm_button))
                }
            },
            dismissButton = {
                TextButton(onClick = { serviceToDisconnect = null }) {
                    Text(stringResource(R.string.dialog_cancel))
                }
            }
        )
    }
}

@Preview(showBackground = true)
@Composable
fun ProfileScreenContentPreview() {
    AREATheme {
        ProfileScreenContent(
            userInfo = UserInfo("John Doe", "john.doe@example.com"),
            servicesState = ApiResult.Success(
                listOf(
                    UserServiceStatus("google", "gmail", "Gmail", "oauth2", true),
                    UserServiceStatus("discord", "discord", "Discord", "none", false),
                )
            ),
            profileUpdateState = ProfileUpdateState.Idle,
            onLogout = {},
            onProfileUpdate = { _, _ -> },
            onSaveApiKey = { _, _ -> },
            onConnectOAuth = { _ -> },
            onDisconnectService = { _ -> }
        )
    }
}
