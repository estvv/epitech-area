package com.tek.area

import android.content.Intent
import android.os.Bundle
import android.util.Log
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.activity.viewModels
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.tek.area.data.network.AuthApi
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.data.repository.AuthRepository
import com.tek.area.ui.auth.AuthViewModel
import com.tek.area.ui.auth.AuthViewModelFactory
import com.tek.area.ui.theme.AREATheme

class MainActivity : ComponentActivity() {
    private val authViewModel: AuthViewModel by viewModels {
        AuthViewModelFactory(
            AuthRepository(AuthApi(), AuthPreferences(this)),
            AuthPreferences(this)
        )
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            AREATheme {
                Surface(
                    modifier = Modifier.fillMaxSize(),
                    color = MaterialTheme.colorScheme.background
                ) {
                    AreaApp()
                }
            }
        }
        handleIntent(intent)
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
    }

    private fun handleIntent(intent: Intent?) {
        val action = intent?.action
        val data = intent?.data

        Log.d("MainActivity", "Handling Intent: Action=$action, Data=$data")

        if (Intent.ACTION_VIEW == action && data != null) {
            val scheme = data.scheme
            val host = data.host
            val path = data.path

            Log.d("MainActivity", "Intent Data: Scheme=$scheme, Host=$host, Path=$path")

            if ("com.tek.area" == scheme && "auth" == host && "/callback" == path) {
                val token = data.getQueryParameter("token")
                Log.d("MainActivity", "Callback received. Token: $token")
                if (!token.isNullOrBlank()) {
                    authViewModel.saveTokenAndLogin(token)
                } else {
                    Log.w("MainActivity", "Callback received but token is missing or blank.")
                }
            } else {
                Log.d("MainActivity", "Intent data does not match callback structure.")
            }
        } else {
            Log.d("MainActivity", "Intent is not ACTION_VIEW or data is null.")
        }
    }
}
