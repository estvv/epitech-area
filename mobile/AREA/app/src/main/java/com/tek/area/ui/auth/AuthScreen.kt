package com.tek.area.ui.auth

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
import androidx.compose.foundation.layout.height
import androidx.compose.foundation.layout.padding
import androidx.compose.foundation.layout.size
import androidx.compose.foundation.rememberScrollState
import androidx.compose.foundation.text.KeyboardActions
import androidx.compose.foundation.text.KeyboardOptions
import androidx.compose.foundation.verticalScroll
import androidx.compose.material.icons.Icons
import androidx.compose.material.icons.outlined.Link
import androidx.compose.material.icons.outlined.Lock
import androidx.compose.material.icons.outlined.Mail
import androidx.compose.material.icons.outlined.Person
import androidx.compose.material3.AlertDialog
import androidx.compose.material3.Button
import androidx.compose.material3.ButtonDefaults
import androidx.compose.material3.Card
import androidx.compose.material3.CardDefaults
import androidx.compose.material3.Checkbox
import androidx.compose.material3.CircularProgressIndicator
import androidx.compose.material3.DividerDefaults
import androidx.compose.material3.HorizontalDivider
import androidx.compose.material3.Icon
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.OutlinedButton
import androidx.compose.material3.OutlinedTextField
import androidx.compose.material3.Scaffold
import androidx.compose.material3.SnackbarHost
import androidx.compose.material3.SnackbarHostState
import androidx.compose.material3.Text
import androidx.compose.material3.TextButton
import androidx.compose.runtime.Composable
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.derivedStateOf
import androidx.compose.runtime.getValue
import androidx.compose.runtime.mutableStateOf
import androidx.compose.runtime.remember
import androidx.compose.runtime.saveable.rememberSaveable
import androidx.compose.runtime.setValue
import androidx.compose.ui.Alignment
import androidx.compose.ui.Modifier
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
import androidx.compose.ui.unit.dp
import androidx.core.net.toUri
import androidx.lifecycle.viewmodel.compose.viewModel
import com.tek.area.R
import com.tek.area.data.network.AuthApi
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.repository.AuthRepository
import com.tek.area.ui.theme.AREATheme

@Composable
fun AuthScreen(
    onLoginSuccess: () -> Unit,
    viewModel: AuthViewModel = viewModel(
        factory = AuthViewModelFactory(
            AuthRepository(
                AuthApi(),
                AuthPreferences(LocalContext.current)
            ),
            AuthPreferences(LocalContext.current)
        )
    )
) {
    var isLogin by rememberSaveable { mutableStateOf(true) }
    var showPassword by rememberSaveable { mutableStateOf(false) }
    var rememberMe by rememberSaveable { mutableStateOf(false) }

    var name by rememberSaveable { mutableStateOf("") }
    var email by rememberSaveable { mutableStateOf("") }
    var password by rememberSaveable { mutableStateOf("") }
    var confirmPassword by rememberSaveable { mutableStateOf("") }

    val emailRegex = Regex("^[A-Za-z0-9+_.-]+@[A-Za-z0-9.-]+\\.[A-Za-z]{2,}\$")
    val arePasswordMatching by remember(password, confirmPassword) {
        derivedStateOf { password == confirmPassword || confirmPassword.isEmpty() }
    }
    val isRegisterFormValid by remember {
        derivedStateOf {
            emailRegex.matches(email) && arePasswordMatching && name.isNotEmpty() && password.isNotEmpty()
        }
    }
    val isLoginFormValid by remember {
        derivedStateOf {
            emailRegex.matches(email) && password.isNotEmpty()
        }
    }

    val uiState by viewModel.uiState.collectAsState()

    val snackbarHostState = remember { SnackbarHostState() }

    val apiBaseUrl by viewModel.apiBaseUrl.collectAsState()

    val context = LocalContext.current
    val authPreferences = remember { AuthPreferences(context) }

    var showForgotPasswordDialog by rememberSaveable { mutableStateOf(false) }

    LaunchedEffect(uiState) {
        when (val state = uiState) {
            is AuthUiState.Success -> onLoginSuccess()

            is AuthUiState.RegisterSuccess -> {
                isLogin = true
                snackbarHostState.showSnackbar(
                    message = "Registration successful! Please check your email to confirm your account."
                )
                viewModel.resetState()
            }

            is AuthUiState.ForgotPasswordSuccess -> {
                snackbarHostState.showSnackbar(
                    message = context.getString(R.string.auth_forgot_password_success)
                )
                viewModel.resetState()
            }

            is AuthUiState.Error -> {
                snackbarHostState.showSnackbar(message = state.message)
                viewModel.resetState()
            }

            else -> {}
        }
    }

    val isLoading = uiState is AuthUiState.Loading

    val focusManager = LocalFocusManager.current

    Scaffold(
        snackbarHost = { SnackbarHost(snackbarHostState) }
    ) { padding ->
        Column(
            modifier = Modifier
                .fillMaxSize()
                .background(MaterialTheme.colorScheme.background)
                .pointerInput(Unit) {
                    detectTapGestures(onTap = {
                        focusManager.clearFocus()
                    })
                }
        ) {
            // Header
            Box(
                modifier = Modifier
                    .fillMaxWidth()
                    .background(MaterialTheme.colorScheme.primary)
                    .padding(24.dp)
                    .padding(top = 20.dp),
                contentAlignment = Alignment.Center
            ) {
                Column(horizontalAlignment = Alignment.CenterHorizontally) {
                    Text(
                        text = stringResource(R.string.app_name),
                        style = MaterialTheme.typography.headlineMedium,
                        color = MaterialTheme.colorScheme.onPrimary,
                        fontWeight = FontWeight.Medium
                    )
                    Text(
                        text = stringResource(R.string.app_slogan),
                        style = MaterialTheme.typography.bodyMedium,
                        color = MaterialTheme.colorScheme.onPrimary
                    )
                }
            }

            // Content
            Box(
                modifier = Modifier
                    .weight(1f)
                    .padding(16.dp),
                contentAlignment = Alignment.Center
            ) {
                Card(
                    modifier = Modifier
                        .fillMaxWidth()
                        .padding(horizontal = 8.dp),
                    colors = CardDefaults.cardColors(
                        containerColor = MaterialTheme.colorScheme.surface
                    )
                ) {
                    Column(
                        modifier = Modifier
                            .padding(20.dp)
                            .verticalScroll(rememberScrollState()),
                        horizontalAlignment = Alignment.CenterHorizontally
                    ) {
                        Text(
                            text = if (isLogin)
                                stringResource(R.string.auth_welcome_back)
                            else
                                stringResource(R.string.auth_create_account),
                            style = MaterialTheme.typography.titleLarge
                        )
                        Spacer(Modifier.height(16.dp))

                        OutlinedTextField(
                            value = apiBaseUrl,
                            onValueChange = { viewModel.onApiBaseUrlChanged(it) },
                            singleLine = true,
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Link,
                                    contentDescription = "Server URL"
                                )
                            },
                            label = { Text("Server URL") },
                            keyboardOptions = KeyboardOptions(
                                imeAction = ImeAction.Next,
                                keyboardType = KeyboardType.Uri
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )
                        Spacer(Modifier.height(8.dp))

                        if (!isLogin) {
                            OutlinedTextField(
                                value = name,
                                onValueChange = { name = it },
                                singleLine = true,
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Outlined.Person,
                                        contentDescription = null
                                    )
                                },
                                label = { Text(stringResource(R.string.auth_username)) },
                                keyboardOptions = KeyboardOptions(
                                    imeAction = ImeAction.Next
                                ),
                                modifier = Modifier.fillMaxWidth()
                            )
                            Spacer(Modifier.height(8.dp))
                        }

                        OutlinedTextField(
                            value = email,
                            onValueChange = { email = it },
                            singleLine = true,
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Mail,
                                    contentDescription = null
                                )
                            },
                            label = { Text(stringResource(R.string.auth_email)) },
                            keyboardOptions = KeyboardOptions(
                                imeAction = ImeAction.Next,
                                keyboardType = KeyboardType.Email
                            ),
                            modifier = Modifier.fillMaxWidth(),
                            isError = if (isLogin) false else (!emailRegex.matches(email) && email.isNotEmpty()),
                        )
                        Spacer(Modifier.height(8.dp))

                        OutlinedTextField(
                            value = password,
                            onValueChange = { password = it },
                            singleLine = true,
                            leadingIcon = {
                                Icon(
                                    imageVector = Icons.Outlined.Lock,
                                    contentDescription = null
                                )
                            },
                            label = { Text(stringResource(R.string.auth_password)) },
                            visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                            keyboardOptions = KeyboardOptions(
                                imeAction = if (isLogin) ImeAction.Done else ImeAction.Next,
                                keyboardType = KeyboardType.Password
                            ),
                            keyboardActions = KeyboardActions(
                                onDone = {
                                    if (isLogin) {
                                        viewModel.login(email, password)
                                    }
                                }
                            ),
                            modifier = Modifier.fillMaxWidth()
                        )

                        if (!isLogin) {
                            Spacer(Modifier.height(8.dp))
                            OutlinedTextField(
                                value = confirmPassword,
                                onValueChange = { confirmPassword = it },
                                singleLine = true,
                                leadingIcon = {
                                    Icon(
                                        imageVector = Icons.Outlined.Lock,
                                        contentDescription = null
                                    )
                                },
                                label = { Text(stringResource(R.string.auth_confirm_password)) },
                                visualTransformation = if (showPassword) VisualTransformation.None else PasswordVisualTransformation(),
                                keyboardOptions = KeyboardOptions(
                                    imeAction = ImeAction.Done,
                                    keyboardType = KeyboardType.Password
                                ),
                                keyboardActions = KeyboardActions(
                                    onDone = {
                                        if (!isLogin) {
                                            viewModel.register(name, email, password)
                                        }
                                    }
                                ),
                                modifier = Modifier.fillMaxWidth(),
                                isError = !arePasswordMatching,
                                supportingText = {
                                    if (arePasswordMatching) {
                                        Text("")
                                    } else {
                                        Text(stringResource(R.string.auth_password_mismatch))
                                    }
                                }
                            )
                        } else {
                            Spacer(Modifier.height(8.dp))
                        }

                        Column(modifier = Modifier.fillMaxWidth()) {
                            Row(verticalAlignment = Alignment.CenterVertically) {
                                if (isLogin) {
                                    Checkbox(
                                        checked = rememberMe,
                                        onCheckedChange = { rememberMe = it }
                                    )
                                    Text(
                                        text = stringResource(R.string.auth_remember_me),
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                } else {
                                    Checkbox(
                                        checked = showPassword,
                                        onCheckedChange = { showPassword = it }
                                    )
                                    Text(
                                        text = stringResource(R.string.auth_show_password),
                                        style = MaterialTheme.typography.bodyMedium
                                    )
                                }
                            }

                            if (isLogin) {
                                TextButton(onClick = { showForgotPasswordDialog = true }) {
                                    Text(stringResource(R.string.auth_forgot_password))
                                }
                            }
                        }

                        Spacer(Modifier.height(12.dp))
                        Button(
                            onClick = {
                                if (isLogin) {
                                    viewModel.login(email, password)
                                } else {
                                    viewModel.register(name, email, password)
                                }
                            },
                            modifier = Modifier
                                .fillMaxWidth()
                                .height(ButtonDefaults.MinHeight),
                            enabled = !isLoading && if (isLogin) isLoginFormValid else isRegisterFormValid
                        ) {
                            if (isLoading) {
                                CircularProgressIndicator(
                                    modifier = Modifier.size(24.dp),
                                    color = MaterialTheme.colorScheme.onPrimary
                                )
                            } else {
                                Text(
                                    if (isLogin)
                                        stringResource(R.string.auth_sign_in)
                                    else
                                        stringResource(R.string.auth_create_account)
                                )
                            }
                        }

                        Spacer(Modifier.height(16.dp))

                        // Separator
                        Row(
                            modifier = Modifier.fillMaxWidth(),
                            verticalAlignment = Alignment.CenterVertically
                        ) {
                            HorizontalDivider(
                                Modifier.weight(1f),
                                DividerDefaults.Thickness,
                                DividerDefaults.color
                            )
                            Text(
                                text = "  " + stringResource(R.string.auth_continue_with) + "  ",
                                color = MaterialTheme.colorScheme.onSurfaceVariant,
                                style = MaterialTheme.typography.labelMedium
                            )
                            HorizontalDivider(
                                Modifier.weight(1f),
                                DividerDefaults.Thickness,
                                DividerDefaults.color
                            )
                        }

                        Spacer(Modifier.height(12.dp))

                        // Social buttons
                        OutlinedButton(
                            onClick = {
                                val service = "google"
                                val url =
                                    "${apiBaseUrl}/api/services/$service/login?platform=mobile"
                                authPreferences.setPendingOAuthService(service)

                                try {
                                    val customTabsIntent = CustomTabsIntent.Builder().build()
                                    customTabsIntent.launchUrl(context, url.toUri())
                                } catch (_: Exception) {
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(stringResource(R.string.auth_oauth_google))
                        }
                        Spacer(Modifier.height(8.dp))
                        OutlinedButton(
                            onClick = {
                                val service = "github"
                                val url =
                                    "${apiBaseUrl}/api/services/$service/login?platform=mobile"
                                authPreferences.setPendingOAuthService(service)

                                try {
                                    val customTabsIntent = CustomTabsIntent.Builder().build()
                                    customTabsIntent.launchUrl(context, url.toUri())
                                } catch (_: Exception) {
                                }
                            },
                            modifier = Modifier.fillMaxWidth()
                        ) {
                            Text(stringResource(R.string.auth_oauth_github))
                        }
//                        Spacer(Modifier.height(8.dp))
//                        OutlinedButton(
//                            // onClick = onSignInWithMicrosoft(),
//                            onClick = {},
//                            modifier = Modifier.fillMaxWidth()
//                        ) {
//                            Text(stringResource(R.string.auth_oauth_microsoft))
//                        }


                        Spacer(Modifier.height(12.dp))
                        TextButton(onClick = { isLogin = !isLogin }) {
                            Text(
                                if (isLogin)
                                    stringResource(R.string.auth_no_account)
                                else
                                    stringResource(R.string.auth_have_account)
                            )
                        }
                    }
                }
            }
        }
    }

    if (showForgotPasswordDialog) {
        var forgotPasswordEmail by rememberSaveable(email) { mutableStateOf(email) }

        AlertDialog(
            onDismissRequest = { showForgotPasswordDialog = false },
            title = { Text(stringResource(R.string.auth_forgot_password_title)) },
            text = {
                Column(verticalArrangement = Arrangement.spacedBy(8.dp)) {
                    Text(stringResource(R.string.auth_forgot_password_text))
                    OutlinedTextField(
                        value = forgotPasswordEmail,
                        onValueChange = { forgotPasswordEmail = it },
                        label = { Text(stringResource(R.string.auth_email)) },
                        modifier = Modifier.fillMaxWidth(),
                        keyboardOptions = KeyboardOptions(
                            imeAction = ImeAction.Done,
                            keyboardType = KeyboardType.Email
                        ),
                        keyboardActions = KeyboardActions(onDone = {
                            if (emailRegex.matches(forgotPasswordEmail)) {
                                viewModel.forgotPassword(forgotPasswordEmail)
                                showForgotPasswordDialog = false
                            }
                        }),
                        isError = !emailRegex.matches(forgotPasswordEmail) && forgotPasswordEmail.isNotEmpty(),
                        singleLine = true
                    )
                }
            },
            confirmButton = {
                Button(
                    onClick = {
                        viewModel.forgotPassword(forgotPasswordEmail)
                        showForgotPasswordDialog = false
                    },
                    enabled = emailRegex.matches(forgotPasswordEmail) && !isLoading
                ) {
                    Text(stringResource(R.string.auth_forgot_password_button_send))
                }
            },
            dismissButton = {
                TextButton(onClick = { showForgotPasswordDialog = false }) {
                    Text(stringResource(R.string.dialog_cancel))
                }
            }
        )
    }
}

@Preview(showBackground = true)
@Composable
fun AuthScreenPreview() {
    AREATheme {
        AuthScreen({})
    }
}
