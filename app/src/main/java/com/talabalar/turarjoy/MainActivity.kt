package com.talabalar.turarjoy

import android.graphics.Color
import android.os.Bundle
import androidx.activity.ComponentActivity
import androidx.activity.SystemBarStyle
import androidx.activity.compose.setContent
import androidx.activity.enableEdgeToEdge
import androidx.compose.foundation.isSystemInDarkTheme
import androidx.compose.runtime.LaunchedEffect
import androidx.compose.runtime.collectAsState
import androidx.compose.runtime.getValue
import androidx.lifecycle.viewmodel.compose.viewModel
import com.talabalar.turarjoy.ui.App
import com.talabalar.turarjoy.ui.AppViewModel
import com.talabalar.turarjoy.ui.theme.MeningYotoqxonamTheme

class MainActivity : ComponentActivity() {
    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        enableEdgeToEdge()
        setContent {
            val viewModel: AppViewModel = viewModel()
            val state by viewModel.state.collectAsState()
            val dark = state.dark ?: isSystemInDarkTheme()
            // Kirish sahifasi har doim to'q fonda, shuning uchun u yerda belgilar oq.
            val whiteIcons = dark || !state.loggedIn
            LaunchedEffect(whiteIcons) {
                val style = SystemBarStyle.auto(Color.TRANSPARENT, Color.TRANSPARENT) { whiteIcons }
                enableEdgeToEdge(style, style)
            }
            MeningYotoqxonamTheme(dark) { App(state, viewModel) }
        }
    }
}
