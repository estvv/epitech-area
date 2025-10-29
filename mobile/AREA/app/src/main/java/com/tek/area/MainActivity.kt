package com.tek.area

import android.content.Intent
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.layout.fillMaxSize
import androidx.compose.material3.MaterialTheme
import androidx.compose.material3.Surface
import androidx.compose.ui.Modifier
import com.tek.area.data.preferences.AuthPreferences
import com.tek.area.ui.theme.AREATheme

class MainActivity : ComponentActivity() {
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
        if (intent?.action == Intent.ACTION_VIEW) {
            val uri = intent.data

            if (uri != null && uri.scheme == "com.tek.area" && uri.host == "auth" && uri.path == "/callback") {

                val token = uri.getQueryParameter("token")

                if (token != null) {
                    val authPrefs = AuthPreferences(applicationContext)

                    val service = authPrefs.getPendingOAuthService()
                    authPrefs.setPendingOAuthService(null)

                    if (service != null) {
                        authPrefs.setUserToken(token)
                        authPrefs.setLoginType(service)

                        val restartIntent = Intent(this, MainActivity::class.java).apply {
                            flags = Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TASK
                        }
                        startActivity(restartIntent)
                        finish()
                    }
                }
            }
        }
    }
}
